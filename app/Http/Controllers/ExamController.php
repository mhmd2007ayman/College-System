<?php

namespace App\Http\Controllers;

use App\Http\Requests\ExamRequest;
use App\Http\Requests\PublishExamRequest;
use App\Http\Requests\UpdateClassroomExamRequest;
use App\Models\Attempt;
use App\Models\Classroom;
use App\Models\ClassroomExam;
use App\Models\Exam;
use App\Services\AuditLogger;
use App\Services\ExamService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Exam templates (title, description, questions) and the sittings created when
 * one is sent to a classroom.
 */
class ExamController extends Controller
{
    public function __construct(
        private ExamService $exams,
        private AuditLogger $audit,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $exams = Exam::where('owner_id', $request->user()->id)
            ->with([
                'publications:id,exam_id,classroom_id,start_at,end_at,duration_min,access_code',
                'publications.classroom:id,name',
            ])
            ->withCount(['examQuestions', 'publications'])
            ->latest('id')
            ->paginate(30);

        return response()->json($exams);
    }

    public function store(ExamRequest $request): JsonResponse
    {
        $exam = $this->exams->create($request->user(), $request->validated());

        $this->audit->log($request->user()->id, 'exam.create', 'exam', $exam->id);

        return response()->json(['exam' => $exam], 201);
    }

    public function show(Exam $exam): JsonResponse
    {
        $this->authorize('view', $exam);

        return response()->json([
            'exam' => $exam->load('examQuestions.question.options', 'examQuestions.question.photos'),
            'total_points' => $exam->totalPoints(),
            'publications' => $exam->publications()->with('classroom:id,name')->get(),
        ]);
    }

    public function update(ExamRequest $request, Exam $exam): JsonResponse
    {
        $this->authorize('manage', $exam);

        $updated = $this->exams->update($exam, $request->validated());

        $this->audit->log($request->user()->id, 'exam.update', 'exam', $exam->id);

        return response()->json(['exam' => $updated]);
    }

    public function destroy(Request $request, Exam $exam): JsonResponse
    {
        $this->authorize('manage', $exam);

        $sat = Attempt::whereHas(
            'classroomExam',
            fn ($q) => $q->where('exam_id', $exam->id),
        )->exists();

        if ($sat) {
            throw ValidationException::withMessages([
                'exam' => 'الامتحان اتعمله محاولات، مش هينفع تتحذف',
            ]);
        }

        $id = $exam->id;
        $exam->delete();

        $this->audit->log($request->user()->id, 'exam.delete', 'exam', $id);

        return response()->json(['message' => 'تم حذف الامتحان']);
    }

    /** Send the template into a classroom: dates, duration and the access code are set here. */
    public function publish(PublishExamRequest $request, Exam $exam): JsonResponse
    {
        $this->authorize('manage', $exam);

        $classroom = Classroom::findOrFail($request->validated('classroom_id'));
        $this->authorize('manage', $classroom);

        $publication = $this->exams->publish($request->user(), $exam, $classroom, $request->validated());

        $this->audit->log($request->user()->id, 'exam.publish', 'classroom_exam', $publication->id);

        return response()->json(['publication' => $publication], 201);
    }

    public function updatePublication(UpdateClassroomExamRequest $request, ClassroomExam $publication): JsonResponse
    {
        $this->authorize('manage', $publication);

        $updated = $this->exams->updatePublication($publication, $request->validated());

        $this->audit->log($request->user()->id, 'exam.update_publication', 'classroom_exam', $publication->id);

        return response()->json(['publication' => $updated]);
    }

    public function unpublish(Request $request, ClassroomExam $publication): JsonResponse
    {
        $this->authorize('manage', $publication);

        $id = $publication->id;
        $this->exams->unpublish($publication);

        $this->audit->log($request->user()->id, 'exam.unpublish', 'classroom_exam', $id);

        return response()->json(['message' => 'تم شيل الامتحان من الفصل']);
    }

    /** The exams sent to one classroom, for its members. */
    public function classroomExams(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('view', $classroom);

        $publications = $classroom->classroomExams()
            ->with('exam:id,title,subject,grade_level,shuffle,show_answers_after')
            ->withCount('attempts')
            ->orderByDesc('start_at')
            ->get();

        return response()->json(['exams' => $publications]);
    }
}