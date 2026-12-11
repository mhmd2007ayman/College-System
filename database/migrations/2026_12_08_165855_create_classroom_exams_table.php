<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1) النشر: الامتحان (template) داخل فصل
        Schema::create('classroom_exams', function (Blueprint $t) {
            $t->id();
            $t->foreignId('exam_id')->constrained()->cascadeOnDelete();
            $t->foreignId('classroom_id')->constrained()->cascadeOnDelete();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->string('access_code', 12)->unique();
            $t->dateTime('start_at');
            $t->dateTime('end_at');
            $t->unsignedSmallInteger('duration_min')->nullable();
            $t->boolean('show_answers_after')->nullable(); // null = زي إعداد الـ template
            $t->timestamps();
            $t->index(['classroom_id', 'start_at']);
        });

        // 2) الـ template ملوش كود ولا مواعيد
        Schema::table('exams', function (Blueprint $t) {
            $t->dropUnique(['access_code']);
            $t->dropColumn(['access_code', 'start_at', 'end_at', 'duration_min']);
        });

        // 3) المحاولة تتبع النشر مش الـ template
        // (الـ unique الجديد بيبدأ بـ student_id عشان الـ FK بتاعه يفضل ليه index)
        Schema::table('attempts', function (Blueprint $t) {
            $t->foreignId('classroom_exam_id')->after('id')
                ->constrained()->cascadeOnDelete();
            $t->unique(['student_id', 'classroom_exam_id']);
        });

        Schema::table('attempts', function (Blueprint $t) {
            $t->dropForeign(['exam_id']);
            $t->dropUnique(['student_id', 'exam_id']);
            $t->dropColumn('exam_id');
        });
    }

    public function down(): void
    {
        // تراجع يدوي مقصود
    }
};