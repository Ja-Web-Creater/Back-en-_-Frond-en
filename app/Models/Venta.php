<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Venta extends Model
{
    use HasFactory;

    protected $fillable = ['paciente_id', 'total', 'fecha'];

    public function paciente()
    {
        return $this->belongsTo(Paciente::class);
    }

    public function facturas()
    {
        return $this->hasMany(Factura::class);
    }
}
