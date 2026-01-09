<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medicamento extends Model
{
    use HasFactory;

    // Nombre de la tabla en la base de datos
    protected $table = 'medicamentos';

    /**
     * Los atributos que se pueden asignar de forma masiva.
     * Estos deben coincidir exactamente con los nombres en tu migración
     * y con las llaves del objeto 'form' en tu React.
     */
    protected $fillable = [
        'nombre',
        'codigo',
        'stock',
        'unidad',
        'umbral',
        'proveedor',
        'fecha_expiracion',
        'ubicacion'
    ];

    /**
     * Casting de atributos.
     * Esto asegura que al enviar los datos a React, el stock sea número 
     * y la fecha mantenga el formato correcto.
     */
    protected $casts = [
        'stock' => 'integer',
        'umbral' => 'integer',
        'fecha_expiracion' => 'date:Y-m-d',
    ];
}