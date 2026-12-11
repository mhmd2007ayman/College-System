<?php

namespace App\Policies;

use App\Models\Assignment;
use App\Models\User;

class AssignmentPolicy
{
    public function view(User $user, Assignment $assignment): bool
    {
        if ($this->manage($user, $assignment)) {
            return true;
        }

        // A student sees it only through a classroom it was published in.
        return $assignment->publications()
            ->whereHas('classroom.enrollments', fn ($q) => $q->where('user_id', $user->id))
            ->exists();
    }

    /** Edit the template, delete it, publish it. */
    public function manage(User $user, Assignment $assignment): bool
    {
        return $user->isAdmin() || $assignment->teacher_id === $user->id;
    }
}
