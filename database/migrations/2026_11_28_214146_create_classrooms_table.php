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
        Schema::create('classrooms', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->foreignId('owner_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->text('description');
            $table->string('code')->unique(); // مهم تكون unique
            $table->string('image')->nullable(); // ✅ خليها string مش text
            

            $table->string('section')->nullable(); // الشعبة (اختياري)
            $table->string('semester')->nullable(); // الفصل الدراسي
            $table->string('level')->nullable(); // الفرقة

            // ✅ أيقونة الفصل (اختياري)
            $table->string('icon')->nullable();
            
            // ✅ إعدادات الفصل (JSON)

            // $table->foreignId('setting_id')
            // ->constrained()
            // ->cascadeOnDelete();

           // $table->json('settings')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classrooms');
    }
};
