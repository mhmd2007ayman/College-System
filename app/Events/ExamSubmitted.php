<?php

namespace App\Events;

use App\Models\Attempt;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ExamSubmitted
{
    use Dispatchable, SerializesModels;

    public function __construct(public Attempt $attempt)
    {
    }
}