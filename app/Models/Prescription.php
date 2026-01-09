<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Prescription extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id', 
        'doctor_id', 
        'fecha', 
        'indicaciones_generales'
    ];

    public function medicines()
{
    return $this->belongsToMany(Medicine::class, 'medicine_prescription') // <-- Nombre exacto de la tabla
                ->withPivot('dosis', 'duracion')
                ->withTimestamps();
}
}