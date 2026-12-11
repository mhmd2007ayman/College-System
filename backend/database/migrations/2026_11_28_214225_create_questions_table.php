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
        Schema::create('questions', function (Blueprint $t) {
            $t->id();
            $t->enum('type', ['single', 'multi', 'tf', 'essay']);
            $t->text('body');
            $t->enum('difficulty', ['easy', 'medium', 'hard'])->default('medium');
            $t->decimal('points', 5, 2)->default(1);
            $t->boolean('is_deleted')->default(false); // soft delete يدوي
            $t->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
