<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * One publication: "this assignment, in this classroom, due at ...".
 */
class ClassroomAssignment extends Model
{
    protected $fillable = ['assignment_id', 'classroom_id', 'due_at', 'max_grade', 'created_by'];

    protected function casts(): array
    {
        return ['due_at' => 'datetime', 'max_grade' => 'integer'];
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class);
    }

    public function isClosed(): bool
    {
        return $this->due_at !== null && now()->greaterThan($this->due_at);
    }

    /** The scale the grade is out of (100 when the doctor did not choose one). */
    public function totalGrade(): int
    {
        return $this->max_grade ?? 100;
    }
}
