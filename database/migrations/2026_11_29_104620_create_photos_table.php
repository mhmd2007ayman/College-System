<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photos', function (Blueprint $t) {
            $t->id();

            $t->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $t->string('path');
            $t->string('original_name');
            $t->string('mime', 120);
            $t->unsignedBigInteger('size');
            $t->string('sha256', 64);

            // nullable عشان storePhoto بيعمل create قبل ما يتربط بالسؤال
            $t->string('imageable_type', 100)->nullable();
            $t->unsignedBigInteger('imageable_id')->nullable();
            $t->unsignedInteger('position')->default(0);

            $t->timestamps();

            $t->index(['imageable_type', 'imageable_id', 'position']);
            $t->index('owner_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photos');
    }
};