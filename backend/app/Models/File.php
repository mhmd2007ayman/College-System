<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A document on the private disk. Every file sits in a unit
 * (subject > semester > unit > files).
 */
class File extends Model
{
    protected $fillable = ['owner_id', 'unit_id', 'path', 'original_name', 'mime', 'size', 'sha256'];

    /** The storage path is internal; clients only ever see the id and a download route. */
    protected $hidden = ['path', 'sha256'];

    protected $appends = ['download_url'];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function getDownloadUrlAttribute(): string
    {
        return url('/api/files/' . $this->id);
    }
}
