<?php

namespace App\Http\Controllers;

use App\Http\Requests\PublishAssignmentRequest;
use App\Http\Requests\SemesterRequest;
use App\Http\Requests\StoreAssignmentRequest;
use App\Http\Requests\SubjectRequest;
use App\Http\Requests\UnitRequest;
use App\Http\Requests\UpdateClassroomAssignmentRequest;
use App\Http\Requests\UploadLibraryFileRequest;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\ClassroomAssignment;
use App\Models\File;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\Unit;
use App\Services\FileStorageService;
use App\Services\ManagerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The manager: subject > semester > unit > files, then the assignment templates
 * and sending one of them to a classroom.
 * Everything here belongs to the doctor who owns the subject; an assistant never comes in.
 */
class ManagerController extends Controller
{
    public function __construct(
        private ManagerService $manager,
        private FileStorageService $files,
    ) {
    }

    public function tree(Request $request): JsonResponse
    {
        return response()->json(['subjects' => $this->manager->tree($request->user())]);
    }

    // ---------------------------------------------------------------- subjects

    public function storeSubject(SubjectRequest $request): JsonResponse
    {
        $subject = $this->manager->createSubject($request->user(), $request->validated());

        return response()->json(['subject' => $subject], 201);
    }

    public function updateSubject(SubjectRequest $request, Subject $subject): JsonResponse
    {
        $this->authorize('manage', $subject);
        $subject->update($request->validated());

        return response()->json(['subject' => $subject]);
    }

    public function destroySubject(Subject $subject): JsonResponse
    {
        $this->authorize('manage', $subject);
        $subject->delete();

        return response()->json(['message' => 'تم حذف المادة']);
    }

    // --------------------------------------------------------------- semesters

    public function storeSemester(SemesterRequest $request, Subject $subject): JsonResponse
    {
        $this->authorize('manage', $subject);

        return response()->json([
            'semester' => $this->manager->createSemester($subject, $request->validated()),
        ], 201);
    }

    public function updateSemester(SemesterRequest $request, Semester $semester): JsonResponse
    {
        $this->authorize('manage', $semester->subject);
        $semester->update($request->validated());

        return response()->json(['semester' => $semester]);
    }

    public function destroySemester(Semester $semester): JsonResponse
    {
        $this->authorize('manage', $semester->subject);
        $semester->delete();

        return response()->json(['message' => 'تم حذف الترم']);
    }

    // ------------------------------------------------------------------- units

    public function storeUnit(UnitRequest $request, Semester $semester): JsonResponse
    {
        $this->authorize('manage', $semester->subject);

        return response()->json([
            'unit' => $this->manager->createUnit($semester, $request->validated()),
        ], 201);
    }

    public function updateUnit(UnitRequest $request, Unit $unit): JsonResponse
    {
        $this->authorize('manage', $unit->semester->subject);
        $unit->update($request->validated());

        return response()->json(['unit' => $unit]);
    }

    public function destroyUnit(Unit $unit): JsonResponse
    {
        $this->authorize('manage', $unit->semester->subject);
        $unit->delete();

        return response()->json(['message' => 'تم حذف الوحدة']);
    }

    public function showUnit(Unit $unit): JsonResponse
    {
        $this->authorize('manage', $unit->semester->subject);

        return response()->json([
            'unit' => $unit->load('semester.subject:id,title,code'),
            'files' => $unit->files()->with('owner:id,name')->get(),
        ]);
    }

    // ------------------------------------------------------------------- files

    public function library(Request $request): JsonResponse
    {
        $files = File::where('owner_id', $request->user()->id)
            ->with('unit.semester.subject:id,title')
            ->latest('id')
            ->paginate(30);

        return response()->json($files);
    }

    public function uploadFile(UploadLibraryFileRequest $request, Unit $unit): JsonResponse
    {
        $this->authorize('manage', $unit->semester->subject);

        $file = $this->manager->uploadFile($request->user(), $unit, $request->file('file'));

        return response()->json(['file' => $file], 201);
    }

    public function destroyFile(File $file): JsonResponse
    {
        $this->authorize('delete', $file);
        $this->files->delete($file);

        return response()->json(['message' => 'تم حذف الملف']);
    }

    // ------------------------------------------------- assignment templates

    public function assignments(Request $request): JsonResponse
    {
        $assignments = Assignment::where('teacher_id', $request->user()->id)
            ->with('file')
            ->withCount('publications')
            ->latest('id')
            ->paginate(30);

        return response()->json($assignments);
    }

    public function storeAssignment(StoreAssignmentRequest $request): JsonResponse
    {
        $assignment = $this->manager->createAssignment(
            $request->user(),
            $request->validated(),
            $request->file('file'),
            $this->libraryFile($request),
        );

        return response()->json(['assignment' => $assignment], 201);
    }

    public function updateAssignment(StoreAssignmentRequest $request, Assignment $assignment): JsonResponse
    {
        $this->authorize('manage', $assignment);

        $assignment = $this->manager->updateAssignment(
            $assignment,
            $request->validated(),
            $request->file('file'),
            $this->libraryFile($request),
        );

        return response()->json(['assignment' => $assignment]);
    }

    public function destroyAssignment(Assignment $assignment): JsonResponse
    {
        $this->authorize('manage', $assignment);
        $assignment->delete();

        return response()->json(['message' => 'تم حذف الواجب']);
    }

    // ------------------------------------------------------------ publications

    /** Send the template into a classroom. The deadline is chosen here, not at creation. */
    public function publishAssignment(PublishAssignmentRequest $request, Assignment $assignment): JsonResponse
    {
        $this->authorize('manage', $assignment);

        $classroom = Classroom::findOrFail($request->validated('classroom_id'));
        // Only the doctor who owns the classroom publishes into it.
        $this->authorize('manage', $classroom);

        $publication = $this->manager->publishAssignment(
            $request->user(),
            $assignment,
            $classroom,
            $request->validated('due_at'),
            $request->validated('max_grade'),
        );

        return response()->json(['publication' => $publication], 201);
    }

    public function updatePublication(UpdateClassroomAssignmentRequest $request, ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('manage', $publication);

        return response()->json([
            'publication' => $this->manager->updatePublication($publication, $request->validated()),
        ]);
    }

    public function unpublish(ClassroomAssignment $publication): JsonResponse
    {
        $this->authorize('manage', $publication);
        $this->manager->unpublish($publication);

        return response()->json(['message' => 'تم شيل الواجب من الفصل']);
    }

    private function libraryFile(Request $request): ?File
    {
        if (! $request->filled('file_id')) {
            return null;
        }

        $file = File::findOrFail($request->validated('file_id'));
        $this->authorize('attach', $file);

        return $file;
    }
}
