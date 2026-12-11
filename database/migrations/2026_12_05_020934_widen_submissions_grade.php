<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // max_grade ممكن يوصل 1000، والـ tinyint أقصاه 255
        Schema::table('submissions', function (Blueprint $t) {
            $t->unsignedSmallInteger('grade')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('submissions', function (Blueprint $t) {
            $t->unsignedTinyInteger('grade')->nullable()->change();
        });
    }
};