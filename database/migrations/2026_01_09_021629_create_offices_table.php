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
        // Esto creará la tabla desde cero
        Schema::create('offices', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // El nombre es obligatorio
            $table->string('address')->nullable(); // Opcional
            $table->string('phone')->nullable();   // Opcional
            $table->string('status')->default('Activo'); // Valor por defecto
            $table->timestamps(); // created_at y updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('offices');
    }
};