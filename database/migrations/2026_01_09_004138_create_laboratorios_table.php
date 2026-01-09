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
        Schema::create('laboratorios', function (Blueprint $table) {
            $table->id();
            
            // Nombre del paciente que se realiza el estudio
            $table->string('paciente');
            
            // Tipo de estudio (Ej: Química Sanguínea, Perfil Lipídico)
            $table->string('examen');
            
            // Fecha oficial del resultado (Diferente a created_at)
            $table->date('fecha_resultado');
            
            // Usamos 'text' para hallazgos porque puede ser una descripción muy larga
            $table->text('hallazgos');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('laboratorios');
    }
};