<?php

namespace App\Policies;

use App\Models\Exam;
use App\Models\User;

class ExamPolicy
{
    public function view(User $user, Exam $exam): bool
    {
        if ($this->manage($user, $exam)) {
            return true;
        }

        return $exam->publications()
            ->whereHas('classroom.enrollments', fn ($q) => $q->where('user_id', $user->id))
            ->exists();
    }

    /** Edit the template, delete it, publish it. */
    public function manage(User $user, Exam $exam): bool
    {
        return $user->isAdmin() || $exam->owner_id === $user->id;
    }
}
