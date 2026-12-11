<?php

namespace App\Policies;

use App\Models\ClassroomExam;
use App\Models\User;

/**
 * One sitting of an exam in one classroom.
 */
class ClassroomExamPolicy
{
    public function view(User $user, ClassroomExam $publication): bool
    {
        return $this->manage($user, $publication)
            || $publication->classroom->isMember($user)
            || $publication->exam->owner_id === $user->id;
    }

    /** Change the dates or the code, or take the exam off the classroom. Doctor only. */
    public function manage(User $user, ClassroomExam $publication): bool
    {
        return $user->isAdmin() || $publication->classroom->isOwnedBy($user);
    }

    /** See the attempts and the scores. Assistants may look. */
    public function viewGrades(User $user, ClassroomExam $publication): bool
    {
        return $this->manage($user, $publication) || $publication->classroom->isAssistant($user);
    }

    /** Sit the exam: enrolled in the classroom and the sitting is open now. */
    public function take(User $user, ClassroomExam $publication): bool
    {
        return $user->isStudent()
            && $publication->classroom->isMember($user)
            && $publication->isOpen();
    }
}
