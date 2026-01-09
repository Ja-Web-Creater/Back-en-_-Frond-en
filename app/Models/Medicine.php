<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medicine extends Model
{
    use HasFactory;

    // Esto permite que Laravel guarde datos en esta tabla
    protected $fillable = ['nombre', 'descripcion'];

    public function prescriptions()
    {
        return $this->belongsToMany(Prescription::class, 'medicine_prescription')
                    ->withPivot('dosis', 'duracion')
                    ->withTimestamps();
    }
}