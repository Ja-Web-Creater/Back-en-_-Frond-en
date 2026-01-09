<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Laboratorio; // Importamos el modelo que creamos
use Illuminate\Http\Request;

class LaboratorioController extends Controller
{
    /**
     * Listar todos los resultados (GET /api/laboratorios)
     */
    public function index()
    {
        // Ordenamos por fecha de resultado más reciente
        return response()->json(Laboratorio::orderBy('fecha_resultado', 'desc')->get());
    }

    /**
     * Guardar un nuevo resultado (POST /api/laboratorios)
     */
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'paciente'        => 'required|string|max:255',
            'examen'          => 'required|string|max:255',
            'fecha_resultado' => 'required|date',
            'hallazgos'       => 'required|string',
        ]);

        $laboratorio = Laboratorio::create($validatedData);

        return response()->json([
            'message' => 'Resultado de laboratorio registrado con éxito',
            'data'    => $laboratorio
        ], 201);
    }

    /**
     * Mostrar un resultado específico (GET /api/laboratorios/{id})
     */
    public function show($id)
    {
        $laboratorio = Laboratorio::findOrFail($id);
        return response()->json($laboratorio);
    }

    /**
     * Actualizar un resultado (PUT /api/laboratorios/{id})
     */
    public function update(Request $request, $id)
    {
        $laboratorio = Laboratorio::findOrFail($id);

        $validatedData = $request->validate([
            'paciente'        => 'required|string|max:255',
            'examen'          => 'required|string|max:255',
            'fecha_resultado' => 'required|date',
            'hallazgos'       => 'required|string',
        ]);

        $laboratorio->update($validatedData);

        return response()->json([
            'message' => 'Resultado actualizado correctamente',
            'data'    => $laboratorio
        ]);
    }

    /**
     * Eliminar un registro (DELETE /api/laboratorios/{id})
     */
    public function destroy($id)
    {
        $laboratorio = Laboratorio::findOrFail($id);
        $laboratorio->delete();

        return response()->json(['message' => 'Registro eliminado correctamente']);
    }
}