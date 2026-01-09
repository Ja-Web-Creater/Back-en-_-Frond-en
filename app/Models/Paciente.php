<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paciente extends Model
{
    use HasFactory;

    protected $fillable = [
        'nombre', 
        'apellido', 
        'email', 
        'telefono', 
        'genero', 
        'fecha_nacimiento',
        // CAMPOS FALTANTES QUE CAUSAN EL ERROR 500:
        'diagnostico',
        'estatus',
        'piso',
        'cama',
        'residente_a_cargo'
    ];
}