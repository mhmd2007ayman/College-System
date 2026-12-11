<?php

namespace App\Policies;

use App\Models\Submission;
use App\Models\User;

class SubmissionPolicy
{
    public function view(User $user, Submission $submission): bool
    {
        if ($user->isAdmin() || $submission->student_id === $user->id) {
            return true;
        }

        $classroom = $submission->classroomAssignment->classroom;

        return $classroom->isOwnedBy($user) || $classroom->isAssistant($user);
    }

    /** Doctor only: an assistant may read the grade, not write it. */
    public function grade(User $user, Submission $submission): bool
    {
        return $user->isAdmin() || $submission->classroomAssignment->classroom->isOwnedBy($user);
    }
}
