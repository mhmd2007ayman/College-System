<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SettingClassroom extends Model
{
    protected $table = 'settings_classroom';
    public $timestamps = false;
    protected $fillable = ['add_comments', 'add_contents'];
    protected $casts = [
        'add_comments' => 'boolean',
        'add_contents' => 'boolean',
    ];

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class, 'classroom_id');
    }
}
