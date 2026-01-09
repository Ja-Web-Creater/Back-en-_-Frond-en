<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ejecuta la migración para añadir columnas.
     */
    public function up(): void
    {
        Schema::table('roles', function (Blueprint $columnas) {
            // Añadimos los campos que tu React está enviando
            if (!Schema::hasColumn('roles', 'descripcion')) {
                $columnas->text('descripcion')->nullable()->after('name');
            }
            if (!Schema::hasColumn('roles', 'nivel')) {
                $columnas->string('nivel')->nullable()->after('descripcion');
            }
        });
    }

    /**
     * Revierte los cambios.
     */
    public function down(): void
    {
        Schema::table('roles', function (Blueprint $columnas) {
            $columnas->dropColumn(['descripcion', 'nivel']);
        });
    }
};