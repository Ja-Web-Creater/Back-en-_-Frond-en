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
        Schema::create('recetas', function (Blueprint $table) {
            $table->id();
            // ID o CURP del paciente para vinculación
            $table->string('paciente_id'); 
            // Nombre para visualización rápida
            $table->string('paciente');
            // Nombre del médico que emite
            $table->string('medico');
            // Fecha de emisión de la receta
            $table->date('fecha_emision');
            // Prescripción médica (Medicamentos, dosis, etc.)
            $table->text('contenido');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recetas');
    }
};