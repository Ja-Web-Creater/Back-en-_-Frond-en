<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prescription; 
use App\Models\Medicine;     
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PrescriptionController extends Controller 
{
    public function store(Request $request)
    {
        try {
            // 1. Crear la receta
            $prescription = Prescription::create([
                'patient_id' => $request->patient_id,
                'doctor_id'  => $request->doctor_id,
                'fecha'      => $request->fecha,
                'indicaciones_generales' => $request->indicaciones_generales,
            ]);

            // 2. Unir los medicamentos en la tabla pivote
            if ($request->has('medicamentos')) {
                foreach ($request->medicamentos as $med) {
                    $prescription->medicines()->attach($med['medicine_id'], [
                        'dosis' => $med['dosis'],
                        'duracion' => $med['duracion']
                    ]);
                }
            }

            // 3. Devolver la receta con sus medicinas cargadas
            return response()->json($prescription->load('medicines'), 201);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error al crear la receta',
                'detalle' => $e->getMessage(),
                'linea' => $e->getLine()
            ], 500);
        }
    }

    public function index()
    {
        return Prescription::with(['medicines', 'patient', 'doctor'])->get();
    }

    public function show($id)
    {
        $prescription = Prescription::with(['patient', 'doctor', 'medicines'])->find($id);
        if (!$prescription) return response()->json(['message' => 'Receta no encontrada'], 404);
        return response()->json($prescription, 200);
    }
}