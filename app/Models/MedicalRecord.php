<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MedicalRecord extends Model
{
    use HasFactory;

    // Estos campos deben ser idénticos a los de tu migración
    protected $fillable = [
        'name',
        'patientId',
        'dob',
        'gender',
        'allergies',
        'chronicDiseases',
        'pastSurgeries'
    ];

    public function consultationNotes()
    {
        return $this->hasMany(ConsultationNote::class);
    }
}