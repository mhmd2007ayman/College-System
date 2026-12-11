<?php

namespace App\Services;

use App\Events\ClassroomAssignmentPublished;
use App\Models\Assignment;
use App\Models\Classroom;
use App\Models\ClassroomAssignment;
use App\Models\ClassroomContent;
use App\Models\File;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * The manager: subject > semester > unit > files, plus the assignment templates
 * and sending one of them into a classroom (the publication).
 */
class ManagerService
{
    public function __construct(private FileStorageService $files)
    {
    }

    // ---------------------------------------------------------------- subjects

    public function createSubject(User $teacher, array $data): Subject
    {
        $subject = new Subject($data);
        $subject->owner_id = $teacher->id;
        $subject->save();

        return $subject;
    }

    /** The whole tree for the manager screen, with counts only (no file contents). */
    public function tree(User $teacher)
    {
        return Subject::where('owner_id', $teacher->id)
            ->with(['semesters' => fn ($q) => $q->withCount('units')])
            ->withCount('semesters')
            ->orderBy('title')
            ->get();
    }

    // --------------------------------------------------------------- semesters

    public function createSemester(Subject $subject, array $data): Semester
    {
        return $subject->semesters()->create(['title' => $data['title']]);
    }

    // ------------------------------------------------------------------- units

    public function createUnit(Semester $semester, array $data): Unit
    {
        return $semester->units()->create(['title' => $data['title']]);
    }

    public function uploadFile(User $teacher, Unit $unit, UploadedFile $upload): File
    {
        return $this->files->storeInUnit($upload, $teacher, $unit);
    }

    // ------------------------------------------------- assignment templates

    /**
     * Create a template. The attachment comes from exactly one place:
     * an upload from the teacher's computer, or a file already in his library.
     */
    public function createAssignment(
        User $teacher,
        array $data,
        ?UploadedFile $upload,
        ?File $existing,
    ): Assignment {
        $assignment = DB::transaction(function () use ($teacher, $data, $upload, $existing) {
            $file = $existing;

            if ($upload !== null) {
                // files.unit_id is required, so an uploaded attachment goes into the
                // doctor's first unit. Without any unit there is nowhere to put it.
                $unit = $this->firstUnitOf($teacher);

                if ($unit === null) {
                    throw ValidationException::withMessages([
                        'file' => 'اعمل مادة وترم ووحدة الأول عشان ترفع ملف',
                    ]);
                }

                $file = $this->files->storeInUnit($upload, $teacher, $unit);
            }

            $assignment = new Assignment([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'file_id' => $file?->id,
            ]);
            $assignment->teacher_id = $teacher->id;
            $assignment->code = $this->uniqueAssignmentCode();
            $assignment->save();

            return $assignment;
        });

        return $assignment->load('file');
    }

    public function updateAssignment(Assignment $assignment, array $data, ?UploadedFile $upload, ?File $existing): Assignment
    {
        if ($upload !== null) {
            $unit = $this->firstUnitOf($assignment->teacher);
            if ($unit === null) {
                throw ValidationException::withMessages(['file' => 'اعمل مادة وفصل ووحدة الأول عشان ترفع ملف']);
            }
            $assignment->file_id = $this->files->storeInUnit($upload, $assignment->teacher, $unit)->id;
        } elseif ($existing !== null) {
            $assignment->file_id = $existing->id;
        }

        $assignment->fill([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
        ])->save();

        return $assignment->load('file');
    }

    // ------------------------------------------------------------ publications

    /**
     * Send the template into a classroom, with the deadline decided now.
     * The same template can be published again later, to this classroom or another.
     */
    public function publishAssignment(
        User $teacher,
        Assignment $assignment,
        Classroom $classroom,
        ?string $dueAt,
        ?int $maxGrade,
    ): ClassroomAssignment {
        $publication = ClassroomAssignment::create([
            'assignment_id' => $assignment->id,
            'classroom_id' => $classroom->id,
            'due_at' => $dueAt,
            'max_grade' => $maxGrade,
            'created_by' => $teacher->id,
        ]);

        // The feed post, the notifications and the audit line happen in listeners.
        ClassroomAssignmentPublished::dispatch($publication);

        return $publication->load(['assignment.file', 'classroom:id,name']);
    }

    public function updatePublication(ClassroomAssignment $publication, array $data): ClassroomAssignment
    {
        $publication->fill(Arr::only($data, ['due_at', 'max_grade']))->save();

        return $publication;
    }

    /** Take it off the classroom. Refused once students have submitted. */
    public function unpublish(ClassroomAssignment $publication): void
    {
        if ($publication->submissions()->exists()) {
            throw ValidationException::withMessages([
                'publication' => 'فيه تسليمات على الواجب، مش هينفع تشيله من الفصل',
            ]);
        }

        DB::transaction(function () use ($publication) {
            ClassroomContent::where('type', ClassroomContent::TYPE_ASSIGNMENT)
                ->where('reference_id', $publication->id)
                ->where('classroom_id', $publication->classroom_id)
                ->delete();

            $publication->delete();
        });
    }

    // ----------------------------------------------------------------- helpers

    private function firstUnitOf(User $teacher): ?Unit
    {
        return Unit::ownedBy($teacher->id)->orderBy('id')->first();
    }

    private function uniqueAssignmentCode(): string
    {
        do {
            $code = Str::upper(Str::random(8));
        } while (Assignment::where('code', $code)->exists());

        return $code;
    }
}
