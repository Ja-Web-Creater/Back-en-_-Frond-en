<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Crea la tabla 'consultorios' sincronizada con el frontend
     */
    public function up(): void
    {
        Schema::create('consultorios', function (Blueprint $table) {
            $table->id();
            // Cambiamos 'numero_consultorio' por 'nombre' para que coincida con React
            $table->string('nombre')->unique(); 
            $table->string('piso');
            // Cambiamos 'descripcion' por 'estado'
            $table->string('estado')->default('Activo'); 
            // Agregamos 'user_id' para la relación con el médico (obligatorio según tu Modelo)
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultorios');
    }
};