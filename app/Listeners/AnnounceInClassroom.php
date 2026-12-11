<?php

namespace App\Listeners;

use App\Events\ClassroomAssignmentPublished;
use App\Events\ClassroomExamPublished;
use App\Models\ClassroomContent;
use App\Models\Enrollment;
use App\Services\NotificationService;
use Illuminate\Contracts\Queue\ShouldQueue;

/**
 * When an assignment or an exam is sent into a classroom, put a post in the feed
 * (type assignment / exam, reference_id = the publication id) and tell the students.
 */
class AnnounceInClassroom implements ShouldQueue
{
    public bool $afterCommit = true;

    public function __construct(private NotificationService $notifications)
    {
    }

    public function handleClassroomAssignmentPublished(ClassroomAssignmentPublished $event): void
    {
        $publication = $event->publication;
        $assignment = $publication->assignment;

        ClassroomContent::create([
            'classroom_id' => $publication->classroom_id,
            'user_id' => $publication->created_by,
            'content' => $assignment->title,
            'type' => ClassroomContent::TYPE_ASSIGNMENT,
            'reference_id' => $publication->id,
            'file_id' => $assignment->file_id,
        ]);

        $this->notifyStudents(
            $publication->classroom_id,
            'واجب جديد',
            $assignment->title,
            'assignment',
            $publication->id,
            ['code' => $assignment->code],
        );
    }

    public function handleClassroomExamPublished(ClassroomExamPublished $event): void
    {
        $publication = $event->publication;
        $exam = $publication->exam;

        ClassroomContent::create([
            'classroom_id' => $publication->classroom_id,
            'user_id' => $publication->created_by,
            'content' => $exam->title,
            'type' => ClassroomContent::TYPE_EXAM,
            'reference_id' => $publication->id,
        ]);

        $this->notifyStudents(
            $publication->classroom_id,
            'امتحان جديد',
            $exam->title,
            'exam',
            $publication->id,
            ['access_code' => $publication->access_code, 'start_at' => $publication->start_at->toIso8601String()],
        );
    }

    private function notifyStudents(int $classroomId, string $title, string $body, string $type, int $referenceId, array $data): void
    {
        $ids = Enrollment::where('classroom_id', $classroomId)->where('role', 'student')->pluck('user_id');

        $this->notifications->send($ids, $title, $body, $type, $referenceId, $data);
    }
}
