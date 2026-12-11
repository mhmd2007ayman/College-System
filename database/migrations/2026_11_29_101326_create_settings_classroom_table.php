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

        Schema::create('settings_classroom', function (Blueprint $table) {
            $table->id();

            $table->foreignId('classroom_id')
            ->unique()
            ->constrained()
            ->cascadeOnDelete();


            $table->boolean('add_comments')->default(false);
            $table->boolean('add_contents')->default(false);
            
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('settings_classroom');
    }
};
