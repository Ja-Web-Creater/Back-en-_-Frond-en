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
        Schema::create('expedientes', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Nombre completo del paciente
            $table->date('dob');    // Fecha de nacimiento
            $table->string('gender')->default('Masculino');
            
            // Campos de antecedentes
            $table->text('allergies')->nullable();
            $table->text('chronicDiseases')->nullable();
            $table->text('pastSurgeries')->nullable();

            // Historial de notas médicas (Se guarda como JSON)
            $table->json('consultation_notes')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('expedientes');
    }
};