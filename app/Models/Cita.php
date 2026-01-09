<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cita extends Model
{
    use HasFactory;

    // Nombre de la tabla (opcional si es el plural de la clase)
    protected $table = 'citas';

    /**
     * Los atributos que se pueden asignar de forma masiva.
     * Esto permite que axios.post('/api/citas', data) funcione.
     */
    protected $fillable = [
        'pacienteId',
        'medicoId',
        'pacienteNombre',
        'medicoNombre',
        'consultorio',
        'estatus',
        'fecha',
        'hora',
        'motivo'
    ];

    /**
     * Formateo automático de tipos de datos.
     */
    protected $casts = [
        'fecha' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
}