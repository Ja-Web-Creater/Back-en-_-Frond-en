<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cita; // <--- Importamos el modelo
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CitaController extends Controller
{
    /**
     * Obtener todas las citas (GET /api/citas)
     */
    public function index()
    {
        // Las traemos ordenadas por fecha y hora para que la agenda tenga sentido
        $citas = Cita::orderBy('fecha', 'asc')
                     ->orderBy('hora', 'asc')
                     ->get();
        return response()->json($citas, 200);
    }

    /**
     * Crear una nueva cita (POST /api/citas)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'pacienteId'     => 'required|string',
            'pacienteNombre' => 'required|string',
            'medicoId'       => 'required|string',
            'fecha'          => 'required|date',
            'hora'           => 'required',
            'estatus'        => 'required|string'
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $cita = Cita::create($request->all());
        return response()->json($cita, 201);
    }

    /**
     * Mostrar una cita específica (GET /api/citas/{id})
     */
    public function show($id)
    {
        $cita = Cita::find($id);
        if (!$cita) {
            return response()->json(['message' => 'Cita no encontrada'], 404);
        }
        return response()->json($cita, 200);
    }

    /**
     * Actualizar una cita (PUT /api/citas/{id})
     */
    public function update(Request $request, $id)
    {
        $cita = Cita::find($id);
        if (!$cita) {
            return response()->json(['message' => 'Cita no encontrada'], 404);
        }

        $cita->update($request->all());
        return response()->json($cita, 200);
    }

    /**
     * Eliminar una cita (DELETE /api/citas/{id})
     */
    public function destroy($id)
    {
        $cita = Cita::find($id);
        if (!$cita) {
            return response()->json(['message' => 'Cita no encontrada'], 404);
        }

        $cita->delete();
        return response()->json(['message' => 'Cita eliminada con éxito'], 200);
    }
}