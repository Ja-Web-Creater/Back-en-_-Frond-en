<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ConsultationNote extends Model
{
    use HasFactory;

    // Los campos que permitimos llenar masivamente
    protected $fillable = [
        'date', 
        'reason', 
        'diagnosis', 
        'treatment', 
        'medical_record_id'
    ];

    /**
     * Relación Inversa: Una nota de consulta pertenece a un solo expediente.
     */
    public function medicalRecord()
    {
        return $this->belongsTo(MedicalRecord::class);
    }
}