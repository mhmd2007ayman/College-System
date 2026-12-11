<?php

namespace App\Events;

use App\Models\ClassroomExam;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ClassroomExamPublished
{
    use Dispatchable, SerializesModels;

    public function __construct(public ClassroomExam $publication)
    {
    }
}