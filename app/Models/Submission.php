<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Submission extends Model
{
    protected $fillable = ['classroom_assignment_id', 'student_id', 'file_id', 'submitted_at', 'is_late', 'grade', 'feedback'];

    protected function casts(): array
    {
        return ['submitted_at' => 'datetime', 'is_late' => 'boolean', 'grade' => 'integer'];
    }

    /** The publication this submission belongs to. */
    public function classroomAssignment(): BelongsTo
    {
        return $this->belongsTo(ClassroomAssignment::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(File::class, 'file_id');
    }
}
