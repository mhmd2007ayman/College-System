<?php

namespace App\Services;

use App\Events\SubmissionGraded;
use App\Events\SubmissionReceived;
use App\Models\ClassroomAssignment;
use App\Models\Submission;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmissionService
{
    public function __construct(private FileStorageService $files)
    {
    }

    /**
     * A submission belongs to the publication, not to the template, so the same
     * student can submit the same assignment again next year.
     */
    public function submit(ClassroomAssignment $publication, User $student, UploadedFile $upload): Submission
    {
        if ($publication->isClosed()) {
            throw ValidationException::withMessages(['file' => 'انتهى موعد تسليم الواجب']);
        }

        $unit = $this->unitForSubmission($publication);

        $submission = DB::transaction(function () use ($publication, $student, $upload, $unit) {
            // Lock the publication row so two quick requests cannot both pass the check.
            ClassroomAssignment::whereKey($publication->id)->lockForUpdate()->first();

            if (Submission::where('classroom_assignment_id', $publication->id)
                ->where('student_id', $student->id)
                ->exists()) {
                throw ValidationException::withMessages(['file' => 'لقد قمت بتسليم هذا الواجب بالفعل']);
            }

            $file = $this->files->storeInUnit($upload, $student, $unit);

            return Submission::create([
                'classroom_assignment_id' => $publication->id,
                'student_id' => $student->id,
                'file_id' => $file->id,
                'submitted_at' => now(),
                'is_late' => false, // late submissions are refused above
            ]);
        });

        SubmissionReceived::dispatch($submission);

        return $submission->load('file');
    }

    public function grade(Submission $submission, int $grade, ?string $feedback): Submission
    {
        $max = $submission->classroomAssignment->totalGrade();

        if ($grade > $max) {
            throw ValidationException::withMessages(['grade' => 'الدرجة من ' . $max]);
        }

        $submission->update(['grade' => $grade, 'feedback' => $feedback]);

        SubmissionGraded::dispatch($submission);

        return $submission;
    }

    /**
     * The files table needs a unit, so a submission is filed in the unit of the
     * assignment material, or in the doctor's first unit.
     */
    private function unitForSubmission(ClassroomAssignment $publication): Unit
    {
        $assignment = $publication->assignment;

        $unit = $assignment->file?->unit
            ?? Unit::ownedBy($assignment->teacher_id)->orderBy('id')->first();

        if ($unit === null) {
            throw ValidationException::withMessages([
                'file' => 'الدكتور لسه معملش وحدة في مادته، مش هينفع نستقبل التسليم',
            ]);
        }

        return $unit;
    }
}
