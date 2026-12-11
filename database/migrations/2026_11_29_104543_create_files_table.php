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
        Schema::create('files', function (Blueprint $t) {
            $t->id();
            

            $t->foreignId('unit_id')
            ->constrained()
            ->cascadeOnDelete();
            
            $t->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $t->string('path');
            $t->string('original_name');
            $t->string('mime', 120);
            $t->unsignedBigInteger('size');
            $t->string('sha256', 64);
            $t->timestamps();
            $t->index(['owner_id', 'created_at']);
        });


     
        
       

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('files');
    }
};
