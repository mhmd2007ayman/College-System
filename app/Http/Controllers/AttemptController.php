<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProctoringEventRequest;
use App\Http\Requests\SaveAnswerRequest;
use App\Models\Attempt;
use App\Models\AttemptAnswer;
use App\Models\ClassroomExam;
use App\Models\Exam;
use App\Services\ExamService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Sitting an exam. Entry is by the sitting (classroom_exams), never by the template.
 */
class AttemptController extends Controller
{
    public function __construct(private ExamService $exams)
    {
    }

    /** محاولات الطالب (للقائمة والمعدل). */
    public function mine(Request $request): JsonResponse
    {
        $attempts = Attempt::where('student_id', $request->user()->id)
            ->with(['classroomExam.exam', 'classroomExam.classroom:id,name'])
            ->latest('id')
            ->get()
            ->map(fn (Attempt $a) => [
                'id'                => $a->id,
                'classroom_exam_id' => $a->classroom_exam_id,
                'started_at'        => $a->started_at,
                'submitted_at'      => $a->submitted_at,
                'score'             => $a->score,
                'total_points'      => $a->classroomExam->exam->totalPoints(),
                'exam'              => [
                    'title'   => $a->classroomExam->exam->title,
                    'subject' => $a->classroomExam->exam->subject,
                ],
                'classroom'         => $a->classroomExam->classroom,
            ]);

        return response()->json(['attempts' => $attempts]);
    }

    /** The student types the code he was given. */
    public function join(Request $request): JsonResponse
    {
        $data = $request->validate([
            'access_code' => ['required', 'string', 'max:12'],
        ]);

        $attempt = $this->exams->startByCode($data['access_code'], $request->user());

        return $this->respond($attempt);
    }

    public function start(Request $request, ClassroomExam $publication): JsonResponse
    {
        $this->authorize('take', $publication);

        $attempt = $this->exams->start($publication, $request->user());

        return $this->respond($attempt);
    }

    public function saveAnswer(SaveAnswerRequest $request, Attempt $attempt): JsonResponse
    {
        $this->own($request, $attempt);

        $this->exams->saveAnswer(
            $attempt,
            (int) $request->validated('question_id'),
            $request->validated('option_ids') ?? [],
            $request->validated('text_answer'),
        );

        return response()->json(['message' => 'تم حفظ الإجابة']);
    }

    public function submit(Request $request, Attempt $attempt): JsonResponse
    {
        $this->own($request, $attempt);

        $attempt = $this->exams->submit($attempt);

        return response()->json([
            'attempt' => $attempt->only(['id', 'started_at', 'submitted_at', 'score']),
        ]);
    }

    /** The student sees his own result; the doctor and the assistants of that classroom too. */
    public function result(Request $request, Attempt $attempt): JsonResponse
    {
        $user = $request->user();
        $publication = $attempt->classroomExam;
        $classroom = $publication->classroom;
        $exam = $publication->exam;
        $isOwner = $attempt->student_id === $user->id;

        $allowed = $isOwner
            || $user->isAdmin()
            || $classroom->isOwnedBy($user)
            || $classroom->isAssistant($user);

        abort_unless($allowed, 403, 'غير مصرح لك');
        abort_if($isOwner && ! $attempt->isSubmitted(), 409, 'لم تسلّم الامتحان بعد');

        $payload = [
            'attempt'      => $attempt->only(['id', 'started_at', 'submitted_at', 'score']),
            'exam'         => ['title' => $exam->title, 'subject' => $exam->subject],
            'total_points' => $exam->totalPoints(),
            'shows_answers' => ! $isOwner || $publication->showsAnswers(),
        ];

        // A student only gets the per-question breakdown when the doctor allowed it.
        if ($payload['shows_answers']) {
            $payload['questions'] = $this->breakdown($attempt, $exam);
        }

        return response()->json($payload);
    }

    public function proctoringEvent(ProctoringEventRequest $request, Attempt $attempt): JsonResponse
    {
        $this->own($request, $attempt);

        $attempt->proctoringEvents()->create(['type' => $request->validated('type')]);

        return response()->json(['message' => 'تم التسجيل'], 201);
    }

    private function own(Request $request, Attempt $attempt): void
    {
        abort_unless($attempt->student_id === $request->user()->id, 403, 'غير مصرح لك');
    }

    /** اللي سلّم يرجع له محاولته بس، واللي لسه بيمتحن ياخد الأسئلة. */
    private function respond(Attempt $attempt): JsonResponse
    {
        if ($attempt->isSubmitted()) {
            return response()->json([
                'attempt' => $attempt->only(['id', 'started_at', 'submitted_at', 'score']),
            ]);
        }

        return response()->json($this->payload($attempt->classroomExam, $attempt));
    }

    /** What the student needs to sit the exam: no is_correct anywhere. */
    private function payload(ClassroomExam $publication, Attempt $attempt): array
    {
        $exam = $publication->exam;

        if (! $publication->isOpen()) {
            throw ValidationException::withMessages(['exam' => 'الامتحان غير متاح الآن']);
        }

        $questions = $exam->examQuestions()->with(['question.options', 'question.photos'])->get();

        // الإجابات المحفوظة (لو الطالب رجع للامتحان)
        $saved = AttemptAnswer::where('attempt_id', $attempt->id)->get()
            ->groupBy('question_id')
            ->map(fn ($rows) => [
                'option_ids'  => $rows->pluck('option_id')->filter()->values()->all(),
                'text_answer' => $rows->pluck('text_answer')->filter()->first(),
            ])
            ->all();

        return [
            'attempt'  => $attempt->only(['id', 'started_at', 'submitted_at']),
            'deadline' => $attempt->deadline(),
            'answers'  => $saved,
            'exam'     => [
                'title'        => $exam->title,
                'description'  => $exam->description,
                'shuffle'      => $exam->shuffle,
                'duration_min' => $publication->duration_min,
                'ends_at'      => $publication->end_at,
                'questions'    => $questions->map(fn ($eq) => [
                    'question_id' => $eq->question_id,
                    'type'        => $eq->question->type,
                    'body'        => $eq->question->body,
                    'points'      => $eq->points,
                    'photos'      => $eq->question->photos->map(fn ($photo) => [
                        'id'  => $photo->id,
                        'url' => $photo->url,
                    ])->all(),
                    'options'     => $eq->question->options->map(fn ($option) => [
                        'id'   => $option->id,
                        'text' => $option->text,
                    ])->all(),
                ])->all(),
            ],
        ];
    }

    /** كل سؤال مع إجابة الطالب والصح والدرجة. */
    private function breakdown(Attempt $attempt, Exam $exam): array
    {
        $awarded = $attempt->results()->pluck('points_awarded', 'question_id');
        $answers = AttemptAnswer::where('attempt_id', $attempt->id)->get()->groupBy('question_id');

        return $exam->examQuestions()->with(['question.options', 'question.photos'])->get()
            ->map(function ($eq) use ($awarded, $answers) {
                $q = $eq->question;
                $given = $answers[$q->id] ?? collect();
                $chosen = $given->pluck('option_id')->filter()->all();

                return [
                    'question_id'    => $q->id,
                    'type'           => $q->type,
                    'body'           => $q->body,
                    'points'         => $eq->points,
                    'points_awarded' => $awarded[$q->id] ?? 0,
                    'text_answer'    => $given->pluck('text_answer')->filter()->first(),
                    'photos'         => $q->photos->map(fn ($p) => ['id' => $p->id, 'url' => $p->url])->all(),
                    'options'        => $q->options->map(fn ($o) => [
                        'id'         => $o->id,
                        'text'       => $o->text,
                        'is_correct' => $o->is_correct,
                        'chosen'     => in_array($o->id, $chosen, true),
                    ])->all(),
                ];
            })->all();
    }
}