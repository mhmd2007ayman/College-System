<?php

namespace App\Listeners;

use App\Events\ExamSubmitted;
use App\Events\SubmissionGraded;
use App\Events\SubmissionReceived;
use App\Services\NotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendActivityNotifications implements ShouldQueue
{
    public bool $afterCommit = true;

    public function __construct(private NotificationService $notifications)
    {
    }

    public function handleSubmissionReceived(SubmissionReceived $event): void
    {
        $submission = $event->submission->loadMissing(['classroomAssignment.assignment', 'student']);
        $publication = $submission->classroomAssignment;

        $this->notifications->send(
            [$publication->classroom->owner_id],
            'تسليم جديد',
            $submission->student->name . ' سلّم: ' . $publication->assignment->title,
            'submission',
            $submission->id,
            ['code' => $publication->assignment->code],
        );
    }

    public function handleSubmissionGraded(SubmissionGraded $event): void
    {
        $submission = $event->submission->loadMissing('classroomAssignment.assignment');
        $publication = $submission->classroomAssignment;

        $this->notifications->send(
            [$submission->student_id],
            'تم تقييم واجبك',
            $publication->assignment->title . ': ' . $submission->grade . '/' . $publication->totalGrade(),
            'grade',
            $submission->id,
            ['code' => $publication->assignment->code],
        );
    }

    public function handleExamSubmitted(ExamSubmitted $event): void
    {
        $attempt = $event->attempt->loadMissing(['classroomExam.exam', 'classroomExam.classroom', 'student']);

        $this->notifications->send(
            [$attempt->classroomExam->classroom->owner_id],
            'تسليم امتحان',
            $attempt->student->name . ' سلّم: ' . $attempt->classroomExam->exam->title,
            'exam',
            $attempt->classroom_exam_id,
            ['access_code' => $attempt->classroomExam->access_code],
        );
    }
}
