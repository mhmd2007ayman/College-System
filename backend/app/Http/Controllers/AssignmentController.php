<?php

namespace App\Http\Controllers;

use App\Http\Requests\GradeSubmissionRequest;
use App\Http\Requests\SubmitAssignmentRequest;
use App\Models\Classroom;
use App\Models\ClassroomAssignment;
use App\Models\Submission;
use App\Services\SubmissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The student side of an assignment, and the doctor's grading.
 * Assignments are created and sent to a classroom from the manager.
 */
class AssignmentController extends Controller
{
    public function __construct(private SubmissionService $submissions)
    {
    }

    /** The assignments sent to one classroom. */
    public function index(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('view', $classroom);

        $publications = $classroom->classroomAssignments()
            ->with(['assignment:id,code,title,description,file_id', 'assignment.file', 'createdBy:id,name'])
            ->withCount('submissions')
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json($publications);
    }

    public function show(ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('view', $publication);

        return response()->json([
            'publication' => $publication->load('assignment.file', 'classroom:id,name'),
            'max_grade'   => $publication->totalGrade(),
            'is_closed'   => $publication->isClosed(),
        ]);
    }

    public function submit(SubmitAssignmentRequest $request, ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('submit', $publication);

        $submission = $this->submissions->submit($publication, $request->user(), $request->file('file'));

        return response()->json(['submission' => $submission], 201);
    }

    /** The student's own submission for this publication, if he sent one. */
    public function mySubmission(Request $request, ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('view', $publication);

        $submission = $publication->submissions()
            ->where('student_id', $request->user()->id)
            ->with('file')
            ->first();

        return response()->json(['submission' => $submission]);
    }

    /** Who submitted. The doctor and the assistants may look. */
    public function submissions(ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('viewGrades', $publication);

        $submissions = $publication->submissions()
            ->with(['student:id,name,email', 'file'])
            ->latest('id')
            ->get();

        return response()->json([
            'submissions' => $submissions,
            'max_grade'   => $publication->totalGrade(),
        ]);
    }

    public function grade(GradeSubmissionRequest $request, Submission $submission): JsonResponse
    {
        $this->authorize('grade', $submission);

        $graded = $this->submissions->grade(
            $submission,
            (int) $request->validated('grade'),
            $request->validated('feedback'),
        );

        return response()->json(['submission' => $graded]);
    }
}
