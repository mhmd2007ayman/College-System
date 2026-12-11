<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Classroom extends Model
{
    protected $fillable = [
        'name', 'description', 'section', 'semester', 'level', 'icon', 'image',
    ];

    // owner_id و code بيتحطوا من الـ Service، فمش fillable (حماية من mass assignment)

    protected $appends = ['image_url'];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image ? asset('storage/' . $this->image) : null;
    }


    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')->withPivot('role')->withTimestamps();
    }

    public function students(): BelongsToMany
    {
        return $this->members()->wherePivot('role', 'student');
    }

    public function assistants(): BelongsToMany
    {
        return $this->members()->wherePivot('role', 'assistant');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function contents(): HasMany
    {
        return $this->hasMany(ClassroomContent::class);
    }

    /** Assignments sent to this classroom (publications, not templates). */
    public function classroomAssignments(): HasMany
    {
        return $this->hasMany(ClassroomAssignment::class);
    }

    /** Exams sent to this classroom (publications, not templates). */
    public function classroomExams(): HasMany
    {
        return $this->hasMany(ClassroomExam::class);
    }

    public function settings(): HasOne
    {
        return $this->hasOne(SettingClassroom::class, 'classroom_id');
    }

    public function isMember(User $user): bool
    {
        return $this->enrollments()->where('user_id', $user->id)->exists();
    }

    public function isOwnedBy(User $user): bool
    {
        return $this->owner_id === $user->id;
    }

    public function isAssistant(User $user): bool
    {
        return $this->enrollments()
            ->where('user_id', $user->id)
            ->where('role', 'assistant')
            ->exists();
    }
}
