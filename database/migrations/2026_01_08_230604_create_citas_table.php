<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ejecuta la migración para crear la tabla 'citas'.
     */
    public function up(): void
    {
        Schema::create('citas', function (Blueprint $table) {
            $table->id();
            // Claves de referencia (IDs)
            $table->string('pacienteId');
            $table->string('medicoId');
            
            // Nombres para referencia visual rápida
            $table->string('pacienteNombre');
            $table->string('medicoNombre');
            
            // Detalles de la cita
            $table->string('consultorio')->nullable();
            $table->string('estatus'); // Programada, Confirmada, etc.
            $table->date('fecha');
            $table->time('hora');
            $table->text('motivo')->nullable();
            
            // Auditoría (created_at, updated_at)
            $table->timestamps();
        });
    }

    /**
     * Revierte la migración (elimina la tabla).
     */
    public function down(): void
    {
        Schema::dropIfExists('citas');
    }
};