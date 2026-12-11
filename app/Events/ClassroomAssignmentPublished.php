<?php

namespace App\Events;

use App\Models\ClassroomAssignment;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/**
 * Fired when an assignment template is sent into a classroom.
 * Carries the publication row, not the template.
 */
class ClassroomAssignmentPublished
{
    use Dispatchable, SerializesModels;

    public function __construct(public ClassroomAssignment $publication)
    {
    }
}
