<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assignments', function (Blueprint $t) {
            $t->id();
            $t->string('code', 12)->unique();
            $t->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            
            $t->foreignId('classroom_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('file_id')->nullable()->constrained('files')->nullOnDelete();
            $t->string('title');
            $t->text('description')->nullable();
            $t->dateTime('due_at')->nullable();
            $t->timestamps();
            $t->index(['teacher_id', 'created_at']);
        });

        Schema::create('submissions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('assignment_id')->constrained()->cascadeOnDelete();
            $t->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $t->foreignId('file_id')->constrained('files')->restrictOnDelete();
            $t->dateTime('submitted_at');
            $t->boolean('is_late')->default(false);
            $t->unsignedTinyInteger('grade')->nullable();
            $t->text('feedback')->nullable();
            $t->timestamps();
            $t->unique(['assignment_id', 'student_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('submissions');
        Schema::dropIfExists('assignments');
    }
};