<?php

namespace App\Policies;

use App\Models\Classroom;
use App\Models\User;

class ClassroomPolicy
{
    public function view(User $user, Classroom $classroom): bool
    {
        return $user->isAdmin() || $classroom->isOwnedBy($user) || $classroom->isMember($user);
    }

    public function comment(User $user, Classroom $classroom): bool
{
    if ($this->manage($user, $classroom)) {
        return true;
    }

    return $classroom->isMember($user) && (bool) $classroom->settings?->add_comments;
}

    /**
     * The doctor: edit and delete the classroom, add and remove members,
     * publish assignments and exams, set the deadlines, grade.
     */
    public function manage(User $user, Classroom $classroom): bool
    {
        return $user->isAdmin() || $classroom->isOwnedBy($user);
    }

    /**
     * Post in the feed. The owner always may. An assistant or a student may only
     * when the owner left add_contents on.
     */
    public function contribute(User $user, Classroom $classroom): bool
    {
        if ($this->manage($user, $classroom)) {
            return true;
        }

        if (! $classroom->isMember($user)) {
            return false;
        }

        return (bool) $classroom->settings?->add_contents;
    }

    /** Read the grade book. Assistants may look; only the doctor grades. */
    public function viewGrades(User $user, Classroom $classroom): bool
    {
        return $this->manage($user, $classroom) || $classroom->isAssistant($user);
    }
}
