<?php

namespace App\Listeners;

use App\Events\ClassroomAssignmentPublished;
use App\Events\ClassroomExamPublished;
use App\Events\ExamSubmitted;
use App\Events\SubmissionGraded;
use App\Events\SubmissionReceived;
use App\Services\AuditLogger;
use Illuminate\Contracts\Queue\ShouldQueue;

class RecordAudit implements ShouldQueue
{
    public bool $afterCommit = true;

    public function __construct(private AuditLogger $audit)
    {
    }

    public function handleClassroomAssignmentPublished(ClassroomAssignmentPublished $e): void
    {
        $this->audit->log(
            $e->publication->created_by,
            'assignment.published',
            'classroom_assignment',
            $e->publication->id,
        );
    }

    public function handleClassroomExamPublished(ClassroomExamPublished $e): void
    {
        $this->audit->log(
            $e->publication->created_by,
            'exam.published',
            'classroom_exam',
            $e->publication->id,
        );
    }

    public function handleSubmissionReceived(SubmissionReceived $e): void
    {
        $this->audit->log($e->submission->student_id, 'submission.created', 'submission', $e->submission->id);
    }

    public function handleSubmissionGraded(SubmissionGraded $e): void
    {
        $this->audit->log(
            $e->submission->classroomAssignment->classroom->owner_id,
            'submission.graded',
            'submission',
            $e->submission->id,
        );
    }

    public function handleExamSubmitted(ExamSubmitted $e): void
    {
        $this->audit->log($e->attempt->student_id, 'attempt.submitted', 'attempt', $e->attempt->id);
    }
}
