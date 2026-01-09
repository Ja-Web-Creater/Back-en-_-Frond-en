<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Laboratorio extends Model
{
    use HasFactory;

    // Nombre de la tabla en la base de datos
    protected $table = 'laboratorios';

    /**
     * Campos que se pueden llenar mediante asignación masiva.
     * Esto permite que el controlador use $request->all() de forma segura.
     */
    protected $fillable = [
        'paciente',
        'examen',
        'fecha_resultado',
        'hallazgos'
    ];

    /**
     * Conversión de tipos de datos.
     * Asegura que la fecha siempre se comporte como un objeto Carbon/Date.
     */
    protected $casts = [
        'fecha_resultado' => 'date:Y-m-d',
    ];
}