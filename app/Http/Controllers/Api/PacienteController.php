<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paciente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PacienteController extends Controller
{
    // Listar pacientes
    public function index() {
        return response()->json(Paciente::orderBy('id', 'desc')->get(), 200);
    }

    // Crear paciente (POST)
    public function store(Request $request) {
        $validator = Validator::make($request->all(), [
            'nombre'   => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email'    => 'nullable|email',
            // Añade aquí los campos médicos si los usas
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $paciente = Paciente::create($request->all());
        return response()->json($paciente, 201);
    }

    // Actualizar paciente (PUT) - EL QUE FALTABA O FALLABA
    public function update(Request $request, $id) {
        try {
            $paciente = Paciente::find($id);

            if (!$paciente) {
                return response()->json(['message' => 'Paciente no encontrado'], 404);
            }

            // Validamos los datos entrantes
            $validator = Validator::make($request->all(), [
                'nombre'   => 'required|string|max:255',
                'apellido' => 'required|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json($validator->errors(), 422);
            }

            // Actualización masiva segura
            $paciente->update($request->all());

            return response()->json([
                'message' => 'Actualizado correctamente',
                'data' => $paciente
            ], 200);

        } catch (\Exception $e) {
            // Esto evita el Error 500 genérico y te da detalles
            return response()->json([
                'error' => 'Error interno del servidor',
                'detalle' => $e->getMessage()
            ], 500);
        }
    }

    // Eliminar paciente (DELETE)
    public function destroy($id) {
        $paciente = Paciente::find($id);
        if (!$paciente) return response()->json(['message' => 'No encontrado'], 404);
        
        $paciente->delete();
        return response()->json(['message' => 'Eliminado'], 200);
    }
}