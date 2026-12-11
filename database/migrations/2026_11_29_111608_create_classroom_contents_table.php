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
        Schema::create('classroom_contents', function (Blueprint $t) {
            $t->id();
            $t->foreignId('classroom_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('style')->nullable();
            $t->text('content');
            $t->foreignId('file_id')->nullable()->constrained('files')->nullOnDelete();
            $t->unsignedInteger('comments_count')->default(0);
            $t->string('type', 20)->default('regular'); // regular | assignment | exam
            $t->unsignedBigInteger('reference_id')->nullable();
            $t->timestamps();
            $t->index(['type', 'reference_id']);
            $t->index(['classroom_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classroom_contents');
    }
};
