<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

/**
 * The assignment template. It has no classroom and no deadline:
 * those live on ClassroomAssignment, one row per classroom it was sent to.
 */
class Assignment extends Model
{
    protected $fillable = ['code', 'file_id', 'title', 'description'];

    public function getRouteKeyName(): string
    {
        return 'code';
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(File::class, 'file_id');
    }

    /** Every classroom this assignment was sent to. */
    public function publications(): HasMany
    {
        return $this->hasMany(ClassroomAssignment::class);
    }

    public function submissions(): HasManyThrough
    {
        return $this->hasManyThrough(
            Submission::class,
            ClassroomAssignment::class,
            'assignment_id',
            'classroom_assignment_id',
        );
    }

    public function isPublishedIn(Classroom $classroom): bool
    {
        return $this->publications()->where('classroom_id', $classroom->id)->exists();
    }
}
