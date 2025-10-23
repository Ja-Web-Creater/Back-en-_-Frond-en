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
        'fecha_nacimiento',
        'telefono',
        'email',
    ];

    public function citas()
    {
        return $this->hasMany(CitaConsulta::class);
    }

    public function historialMedico()
    {
        return $this->hasMany(HistorialMedico::class);
    }
}
