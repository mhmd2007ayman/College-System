<?php

namespace App\Policies;

use App\Models\Assignment;
use App\Models\ClassroomContent;
use App\Models\File;
use App\Models\Submission;
use App\Models\User;

class FilePolicy
{
    /** Pick an existing file from the library when creating an assignment. */
    public function attach(User $user, File $file): bool
    {
        return $user->isAdmin() || $file->owner_id === $user->id;
    }

    public function view(User $user, File $file): bool
    {
        if ($this->attach($user, $file)) {
            return true;
        }

        // Assignment material: members of a classroom it was published in.
        $assignments = Assignment::where('file_id', $file->id)->with('publications.classroom')->get();
        foreach ($assignments as $assignment) {
            if ($assignment->teacher_id === $user->id) {
                return true;
            }
            foreach ($assignment->publications as $publication) {
                if ($publication->classroom->isMember($user)) {
                    return true;
                }
            }
        }

        // A student's submission: the doctor and the assistants of that classroom.
        $submission = Submission::where('file_id', $file->id)->first();
        if ($submission) {
            $classroom = $submission->classroomAssignment->classroom;
            if ($classroom->isOwnedBy($user) || $classroom->isAssistant($user)) {
                return true;
            }
        }

        // A post attachment: the members of that classroom.
        return ClassroomContent::where('file_id', $file->id)
            ->whereHas('classroom.enrollments', fn ($q) => $q->where('user_id', $user->id))
            ->exists();
    }

    public function delete(User $user, File $file): bool
    {
        return $this->attach($user, $file);
    }
}
