<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('exams', function (Blueprint $t) {
            $t->id();
            $t->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $t->string('grade_level')->nullable();
            $t->string('title');
            $t->string('access_code', 12)->unique();
            $t->string('subject')->nullable();
            $t->text('description')->nullable();
            $t->dateTime('start_at');
            $t->dateTime('end_at');
            $t->unsignedSmallInteger('duration_min');
            $t->boolean('shuffle')->default(false);
            $t->boolean('show_answers_after')->default(false);
            $t->timestamps();
        });
        
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exams');
    }
};
