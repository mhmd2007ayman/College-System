<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * An image attached to another row (a question today, an option or a classroom later).
 */
class Photo extends Model
{
    protected $fillable = ['owner_id', 'path', 'original_name', 'mime', 'size', 'sha256', 'position'];

    protected $hidden = ['path', 'sha256'];

    protected $appends = ['url'];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function imageable(): MorphTo
    {
        return $this->morphTo();
    }

    public function getUrlAttribute(): string
    {
        return url('/api/photos/' . $this->id);
    }
}
