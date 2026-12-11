<?php

namespace App\Policies;

use App\Models\ClassroomExam;
use App\Models\Exam;
use App\Models\Photo;
use App\Models\Question;
use App\Models\User;

class PhotoPolicy
{
    public function view(User $user, Photo $photo): bool
    {
        if ($user->isAdmin() || $photo->owner_id === $user->id) {
            return true;
        }

        $imageable = $photo->imageable;

        // A question image is visible to a student who has an exam that uses the question.
        if ($imageable instanceof Question) {
            return ClassroomExam::whereHas(
                'exam.examQuestions',
                fn ($q) => $q->where('question_id', $imageable->id),
            )->whereHas(
                'classroom.enrollments',
                fn ($q) => $q->where('user_id', $user->id),
            )->exists();
        }

        return false;
    }

    /** Attaching an image to a question: the doctor whose exam uses that question. */
    public function create(User $user, Question $question): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return Exam::where('owner_id', $user->id)
            ->whereHas('examQuestions', fn ($q) => $q->where('question_id', $question->id))
            ->exists();
    }

    public function delete(User $user, Photo $photo): bool
    {
        return $user->isAdmin() || $photo->owner_id === $user->id;
    }
}
