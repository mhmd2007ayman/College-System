<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Comment extends Model
{
    use HasFactory;

    protected $fillable = [
        'classroom_content_id',
        'user_id',
        'comment',
    ];

    public function content() {
        return $this->belongsTo(ClassroomContent::class, 'classroom_content_id');
    }

    public function user() {
        return $this->belongsTo(User::class);
    }
}
