<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'fecha_hora',
        'motivo',
        'estado',
        'notas'
    ];

    // Relación: Una cita pertenece a un paciente
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    // Relación: Una cita pertenece a un médico
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}