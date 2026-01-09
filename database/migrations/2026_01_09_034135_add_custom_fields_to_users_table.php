<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Agregamos los campos necesarios para la gestión de médicos y roles.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Agregamos 'rol' para definir si es Administrativo, Médico de Base, etc.
            if (!Schema::hasColumn('users', 'rol')) {
                $table->string('rol')->nullable()->after('email');
            }

            // Agregamos 'residente_asignado' para la lógica de hospital
            if (!Schema::hasColumn('users', 'residente_asignado')) {
                $table->string('residente_asignado')->nullable()->after('rol');
            }
            
            // Nota: El error anterior mencionaba una columna 'role'. 
            // Si tu código de React o el Controlador usa 'role' (en inglés), 
            // descomenta la siguiente línea:
            // $table->string('role')->nullable()->after('rol');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['rol', 'residente_asignado']);
        });
    }
};