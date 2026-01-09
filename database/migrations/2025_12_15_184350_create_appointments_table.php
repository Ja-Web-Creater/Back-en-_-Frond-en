<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            // Relación con Pacientes (Asegúrate que la tabla se llame 'patients')
            $table->foreignId('patient_id')->constrained('patients')->onDelete('cascade');
            // Relación con Médicos (Asegúrate que la tabla se llame 'doctors')
           // Cambia 'doctors' por 'medicos'
$table->foreignId('doctor_id')->constrained('medicos')->onDelete('cascade');
            
            $table->dateTime('fecha_hora');
            $table->string('motivo');
            $table->enum('estado', ['Pendiente', 'Completada', 'Cancelada'])->default('Pendiente');
            $table->text('notas')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};