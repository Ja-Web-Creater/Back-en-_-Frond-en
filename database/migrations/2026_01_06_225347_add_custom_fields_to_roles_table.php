<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('roles', function (Blueprint $table) {
            // Añadimos lo que React necesita
            $table->text('descripcion')->nullable()->after('name');
            $table->string('nivel')->nullable()->after('descripcion');
        });
    }

    public function down(): void
    {
        Schema::table('roles', function (Blueprint $table) {
            $table->dropColumn(['descripcion', 'nivel']);
        });
    }
};