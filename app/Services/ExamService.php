<?php

namespace App\Services;

use App\Events\ClassroomExamPublished;
use App\Events\ExamSubmitted;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\AttemptQuestionResult;
use App\Models\Classroom;
use App\Models\ClassroomContent;
use App\Models\ClassroomExam;
use App\Models\Exam;
use App\Models\ExamQuestion;
use App\Models\Question;
use App\Models\User;
use App\Support\ExamScoring;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ExamService
{
    /** Create the template with its questions. No dates, no code: those come at publishing. */
    public function create(User $owner, array $data): Exam
    {
        return DB::transaction(function () use ($owner, $data) {
            $exam = new Exam([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'subject' => $data['subject'] ?? null,
                'grade_level' => $data['grade_level'] ?? null,
                'shuffle' => $data['shuffle'] ?? false,
                'show_answers_after' => $data['show_answers_after'] ?? false,
            ]);
            $exam->owner_id = $owner->id;
            $exam->save();

            $this->syncQuestions($exam, $data['questions']);

            return $exam->load('examQuestions.question.options', 'examQuestions.question.photos');
        });
    }

    public function update(Exam $exam, array $data): Exam
    {
        DB::transaction(function () use ($exam, $data) {
            $exam->fill([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'subject' => $data['subject'] ?? null,
                'grade_level' => $data['grade_level'] ?? null,
                'shuffle' => $data['shuffle'] ?? false,
                'show_answers_after' => $data['show_answers_after'] ?? false,
            ])->save();

            if (array_key_exists('questions', $data)) {
                // Changing the questions of an exam somebody already sat would rewrite history.
                $sat = Attempt::whereHas(
                    'classroomExam',
                    fn ($q) => $q->where('exam_id', $exam->id),
                )->exists();

                if ($sat) {
                    throw ValidationException::withMessages([
                        'questions' => 'الامتحان اتعمله محاولات، مش هينفع تغيّر أسئلته',
                    ]);
                }

                $exam->examQuestions()->delete();
                $this->syncQuestions($exam, $data['questions']);
            }
        });

        return $exam->load('examQuestions.question.options', 'examQuestions.question.photos');
    }

    /** Send the template into a classroom: the dates, the duration and the code are decided here. */
    public function publish(User $teacher, Exam $exam, Classroom $classroom, array $data): ClassroomExam
    {
        if ($exam->examQuestions()->doesntExist()) {
            throw ValidationException::withMessages(['exam' => 'الامتحان مفيهوش أسئلة']);
        }

        $publication = ClassroomExam::create([
            'exam_id' => $exam->id,
            'classroom_id' => $classroom->id,
            'start_at' => $data['start_at'],
            'end_at' => $data['end_at'],
            'duration_min' => $data['duration_min'] ?? null,
            'access_code' => $this->uniqueCode(),
            'show_answers_after' => $data['show_answers_after'] ?? null,
            'created_by' => $teacher->id,
        ]);

        ClassroomExamPublished::dispatch($publication);

        return $publication->load(['exam', 'classroom:id,name']);
    }

    public function updatePublication(ClassroomExam $publication, array $data): ClassroomExam
    {
        foreach (['start_at', 'end_at', 'duration_min', 'show_answers_after'] as $key) {
            if (array_key_exists($key, $data)) {
                $publication->{$key} = $data[$key];
            }
        }

        if ($publication->end_at->lessThanOrEqualTo($publication->start_at)) {
            throw ValidationException::withMessages(['end_at' => 'وقت النهاية لازم يكون بعد البداية']);
        }

        if (! empty($data['regenerate_code'])) {
            $publication->access_code = $this->uniqueCode();
        }

        $publication->save();

        return $publication;
    }

    /** Take it off the classroom. Refused once a student has started. */
    public function unpublish(ClassroomExam $publication): void
    {
        if ($publication->attempts()->exists()) {
            throw ValidationException::withMessages([
                'publication' => 'فيه طلبة بدأوا الامتحان، مش هينفع تشيله من الفصل',
            ]);
        }

        DB::transaction(function () use ($publication) {
            ClassroomContent::where('type', ClassroomContent::TYPE_EXAM)
                ->where('reference_id', $publication->id)
                ->where('classroom_id', $publication->classroom_id)
                ->delete();

            $publication->delete();
        });
    }

    /**
     * Entry rules: enrolled in the classroom and the sitting is open.
     * One attempt per student per sitting: calling start again returns the same attempt.
     */
    public function start(ClassroomExam $publication, User $student): Attempt
    {
        if (! $publication->classroom->isMember($student)) {
            abort(403, 'غير مسجل في هذا الفصل');
        }

        if (! $publication->isOpen()) {
            throw ValidationException::withMessages(['exam' => 'الامتحان غير متاح الآن']);
        }

        try {
            $attempt = Attempt::firstOrCreate(
                ['student_id' => $student->id, 'classroom_exam_id' => $publication->id],
                ['started_at' => now()],
            );
        } catch (UniqueConstraintViolationException) {
            $attempt = Attempt::where('student_id', $student->id)
                ->where('classroom_exam_id', $publication->id)
                ->firstOrFail();
        }

        return $attempt;
    }

    /** The student types the code he got from the classroom feed. */
    public function startByCode(string $code, User $student): Attempt
    {
        $publication = ClassroomExam::where('access_code', Str::upper(trim($code)))->first();

        if (! $publication) {
            throw ValidationException::withMessages(['access_code' => 'كود غير صحيح']);
        }

        return $this->start($publication, $student);
    }

    /** Replace the saved answer of one question. */
    public function saveAnswer(Attempt $attempt, int $questionId, array $optionIds, ?string $text): void
    {
        $this->assertWritable($attempt);

        $examQuestion = $attempt->classroomExam->exam->examQuestions()
            ->where('question_id', $questionId)
            ->first();

        if (! $examQuestion) {
            throw ValidationException::withMessages(['question_id' => 'السؤال ليس من هذا الامتحان']);
        }

        $question = Question::with('options')->findOrFail($questionId);

        if ($question->type === 'essay') {
            $optionIds = [];
        } else {
            $text = null;
            $valid = $question->options->pluck('id')->all();

            if (array_diff($optionIds, $valid)) {
                throw ValidationException::withMessages(['option_ids' => 'اختيار غير صالح']);
            }

            if (in_array($question->type, ['single', 'tf'], true) && count($optionIds) > 1) {
                throw ValidationException::withMessages(['option_ids' => 'يسمح باختيار واحد فقط']);
            }
        }

        DB::transaction(function () use ($attempt, $question, $optionIds, $text) {
            AttemptAnswer::where('attempt_id', $attempt->id)
                ->where('question_id', $question->id)
                ->delete();

            foreach (array_unique($optionIds) as $optionId) {
                AttemptAnswer::create([
                    'attempt_id' => $attempt->id,
                    'question_id' => $question->id,
                    'option_id' => $optionId,
                ]);
            }

            if ($text !== null && $text !== '') {
                AttemptAnswer::create([
                    'attempt_id' => $attempt->id,
                    'question_id' => $question->id,
                    'text_answer' => $text,
                ]);
            }
        });
    }

    public function submit(Attempt $attempt): Attempt
    {
        if ($attempt->isSubmitted()) {
            return $attempt; // idempotent
        }

        // Submitting after the deadline is allowed (auto submit); only saved answers count.
        DB::transaction(function () use ($attempt) {
            $locked = Attempt::whereKey($attempt->id)->lockForUpdate()->first();

            if ($locked->isSubmitted()) {
                return;
            }

            $total = $this->grade($locked);
            $locked->forceFill(['submitted_at' => now(), 'score' => $total])->save();
        });

        $attempt->refresh();
        ExamSubmitted::dispatch($attempt);

        return $attempt;
    }

    /** Writes attempt_question_results and returns the total score. */
    private function grade(Attempt $attempt): float
    {
        $examQuestions = $attempt->classroomExam->exam->examQuestions()
            ->with('question.options')
            ->get();

        $answers = AttemptAnswer::where('attempt_id', $attempt->id)->get()->groupBy('question_id');
        $total = 0.0;

        AttemptQuestionResult::where('attempt_id', $attempt->id)->delete();

        foreach ($examQuestions as $examQuestion) {
            $question = $examQuestion->question;
            $awarded = 0.0;

            if ($question->isChoice()) {
                $correctIds = $question->options->where('is_correct', true)->pluck('id')->all();
                $chosen = ($answers[$question->id] ?? collect())->pluck('option_id')->filter()->all();

                $awarded = ExamScoring::choice(
                    count(array_intersect($chosen, $correctIds)),
                    count(array_diff($chosen, $correctIds)),
                    count($correctIds),
                    (float) $examQuestion->points,
                );
            }
            // Essay questions stay at 0 until the doctor grades them.

            AttemptQuestionResult::create([
                'attempt_id' => $attempt->id,
                'question_id' => $question->id,
                'points_awarded' => $awarded,
            ]);

            $total += $awarded;
        }

        return round($total, 2);
    }

    private function assertWritable(Attempt $attempt): void
    {
        if ($attempt->isSubmitted()) {
            throw ValidationException::withMessages(['attempt' => 'تم تسليم الامتحان بالفعل']);
        }

        // 15 seconds of grace for network delay.
        if (now()->greaterThan($attempt->deadline()->addSeconds(15))) {
            throw ValidationException::withMessages(['attempt' => 'انتهى وقت الامتحان']);
        }
    }

    private function syncQuestions(Exam $exam, array $rows): void
    {
        foreach (array_values($rows) as $position => $row) {
            $question = Question::whereKey($row['question_id'])
                ->where('is_deleted', false)
                ->firstOrFail();

            ExamQuestion::create([
                'exam_id' => $exam->id,
                'question_id' => $question->id,
                'points' => $row['points'] ?? $question->points,
                'position' => $position,
            ]);
        }
    }

    private function uniqueCode(): string
    {
        do {
            $code = Str::upper(Str::random(8));
        } while (ClassroomExam::where('access_code', $code)->exists());

        return $code;
    }
}
