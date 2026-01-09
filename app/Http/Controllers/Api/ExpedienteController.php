<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expediente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ExpedienteController extends Controller
{
    // Obtener todos los expedientes (GET /api/expedientes)
    public function index()
    {
        return response()->json(Expediente::orderBy('id', 'desc')->get(), 200);
    }

    // Crear un nuevo expediente (POST /api/expedientes)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'dob'  => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // Inicializamos consultation_notes como un array vacío
        $data = $request->all();
        $data['consultation_notes'] = [];

        $expediente = Expediente::create($data);
        return response()->json($expediente, 201);
    }

    // Actualizar datos generales (PUT /api/expedientes/{id})
    public function update(Request $request, $id)
    {
        $expediente = Expediente::find($id);
        if (!$expediente) return response()->json(['message' => 'Expediente no encontrado'], 404);

        $expediente->update($request->all());
        return response()->json($expediente, 200);
    }

    // AGREGAR NOTA MÉDICA (POST /api/expedientes/{id}/notas)
    // Esta función es la que llama tu botón "Guardar Nota" en React
    public function addNote(Request $request, $id)
    {
        $expediente = Expediente::find($id);
        if (!$expediente) return response()->json(['message' => 'Expediente no encontrado'], 404);

        // Obtenemos las notas actuales (Laravel las convierte de JSON a Array por el Cast del modelo)
        $notes = $expediente->consultation_notes ?? [];

        // Estructura de la nota que viene de tu Frontend
        $newNote = [
            'id' => uniqid(),
            'date' => $request->date ?? date('Y-m-d'),
            'reason' => $request->reason,
            'diagnosis' => $request->diagnosis,
            'treatment' => $request->treatment
        ];

        // Añadir al principio de la lista para que la más reciente salga primero
        array_unshift($notes, $newNote);

        $expediente->consultation_notes = $notes;
        $expediente->save();

        return response()->json($expediente, 200);
    }

    // Eliminar expediente (DELETE /api/expedientes/{id})
    public function destroy($id)
    {
        $expediente = Expediente::find($id);
        if ($expediente) {
            $expediente->delete();
            return response()->json(['message' => 'Eliminado con éxito'], 200);
        }
        return response()->json(['message' => 'No encontrado'], 404);
    }
}