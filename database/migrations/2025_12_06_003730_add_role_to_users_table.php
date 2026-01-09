<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Creamos 'rol' (sin la e) para que coincida con tu error
            $table->string('rol')->default('Médico de Base')->after('email');
            // Creamos 'residente_asignado' porque tu error dice que falta
            $table->string('residente_asignado')->nullable()->after('rol');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['rol', 'residente_asignado']);
        });
    }
};