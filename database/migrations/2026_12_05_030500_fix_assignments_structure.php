<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1) أعمدة جدول النشر
        Schema::table('classroom_assignments', function (Blueprint $t) {
            $t->foreignId('assignment_id')->after('id')->constrained()->cascadeOnDelete();
            $t->foreignId('classroom_id')->after('assignment_id')->constrained()->cascadeOnDelete();
            $t->foreignId('created_by')->nullable()->after('classroom_id')
                ->constrained('users')->nullOnDelete();
            $t->dateTime('due_at')->nullable()->after('created_by');
            $t->unsignedSmallInteger('max_grade')->nullable()->after('due_at');
            $t->unique(['assignment_id', 'classroom_id']);
        });

        // 2) التسليمات تتبع النشر مش الـ template
        Schema::table('submissions', function (Blueprint $t) {
            $t->dropForeign(['assignment_id']);
            $t->dropUnique(['assignment_id', 'student_id']);
            $t->dropColumn('assignment_id');
        });

        Schema::table('submissions', function (Blueprint $t) {
            $t->foreignId('classroom_assignment_id')->after('id')
                ->constrained('classroom_assignments')->cascadeOnDelete();
            $t->unique(['classroom_assignment_id', 'student_id']);
            $t->unsignedSmallInteger('grade')->nullable()->change();
        });

        // 3) الـ template ملوش فصل ولا ميعاد
        Schema::table('assignments', function (Blueprint $t) {
            $t->dropForeign(['classroom_id']);
            $t->dropColumn(['classroom_id', 'due_at']);
        });
    }

    public function down(): void
    {
        // تراجع يدوي مقصود
    }
};