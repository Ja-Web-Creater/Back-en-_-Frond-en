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
        Schema::create('medicamentos', function (Blueprint $table) {
            $table->id();
            // Nombre comercial/genérico
            $table->string('nombre');
            // Código de barras o SKU único
            $table->string('codigo')->unique();
            // Cantidad disponible
            $table->integer('stock')->default(0);
            // Presentación: Tabletas, Cápsulas, Viales
            $table->string('unidad');
            // Nivel mínimo antes de disparar alerta
            $table->integer('umbral')->default(10);
            // Nombre del laboratorio o distribuidor
            $table->string('proveedor')->nullable();
            // Fecha de caducidad
            $table->date('fecha_expiracion');
            // Localización física (ej: Estante A1, Refri 2)
            $table->string('ubicacion')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('medicamentos');
    }
};