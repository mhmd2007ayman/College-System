<?php

namespace App\Policies;

use App\Models\Subject;
use App\Models\User;

class SubjectPolicy
{
    public function view(User $user, Subject $subject): bool
    {
        return $this->manage($user, $subject);
    }

    /** Only the doctor who owns the subject touches it, its semesters and its units. */
    public function manage(User $user, Subject $subject): bool
    {
        return $user->isAdmin() || $subject->owner_id === $user->id;
    }
}
