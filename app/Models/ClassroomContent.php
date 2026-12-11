<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassroomContent extends Model
{
    public const TYPE_REGULAR = 'regular';
    public const TYPE_ASSIGNMENT = 'assignment';
    public const TYPE_EXAM = 'exam';

    protected $fillable = ['classroom_id', 'user_id', 'style', 'content', 'file_id', 'type', 'reference_id'];

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(File::class, 'file_id');
    }

    public function comments()
{
    return $this->hasMany(Comment::class, 'classroom_content_id');
}

    /**
     * The publication this post links to (null for regular posts).
     * reference_id is a classroom_assignments.id or a classroom_exams.id,
     * never a template id.
     */
    public function reference(): ?Model
    {
        return match ($this->type) {
            self::TYPE_ASSIGNMENT => ClassroomAssignment::find($this->reference_id),
            self::TYPE_EXAM => ClassroomExam::find($this->reference_id),
            default => null,
        };
    }
}
