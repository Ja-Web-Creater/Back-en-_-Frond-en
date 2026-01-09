<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Expediente extends Model
{
    use HasFactory;

    // Esto permite que Laravel acepte los datos enviados desde React
    protected $fillable = [
        'name', 
        'dob', 
        'gender', 
        'allergies', 
        'chronicDiseases', 
        'pastSurgeries', 
        'consultation_notes'
    ];

    // Esto es vital: convierte el JSON de la base de datos en un array de PHP
    protected $casts = [
        'consultation_notes' => 'array'
    ];
}