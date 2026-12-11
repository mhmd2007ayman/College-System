<?php

namespace App\Policies;

use App\Models\ClassroomAssignment;
use App\Models\User;

/**
 * One publication of an assignment in one classroom.
 */
class ClassroomAssignmentPolicy
{
    public function view(User $user, ClassroomAssignment $publication): bool
    {
        return $this->manage($user, $publication)
            || $publication->classroom->isMember($user)
            || $publication->assignment->teacher_id === $user->id;
    }

    /**
     * Change the deadline or the max grade, or take the assignment off the classroom.
     * The doctor who owns the classroom only. An assistant never does this.
     */
    public function manage(User $user, ClassroomAssignment $publication): bool
    {
        return $user->isAdmin() || $publication->classroom->isOwnedBy($user);
    }

    /** See who submitted. Assistants may look at the list and the grades. */
    public function viewGrades(User $user, ClassroomAssignment $publication): bool
    {
        return $this->manage($user, $publication) || $publication->classroom->isAssistant($user);
    }

    /** Change a grade. Doctor only. */
    public function grade(User $user, ClassroomAssignment $publication): bool
    {
        return $this->manage($user, $publication);
    }

    public function submit(User $user, ClassroomAssignment $publication): bool
    {
        return $user->isStudent()
            && $publication->classroom->isMember($user)
            && ! $publication->isClosed();
    }
}
