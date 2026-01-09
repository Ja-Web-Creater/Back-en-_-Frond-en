<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class RoleController extends Controller
{
    public function index()
    {
        return response()->json(Role::all(), 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|unique:roles,name',
            'descripcion' => 'nullable|string',
            'nivel' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => 'Validación fallida', 'details' => $validator->errors()], 422);
        }

        try {
            $role = Role::create([
                'name' => $request->name,
                'descripcion' => $request->descripcion,
                'nivel' => $request->nivel,
                'guard_name' => 'web' // Valor requerido por Spatie
            ]);
            return response()->json($role, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Error de base de datos: ' . $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $role = Role::findOrFail($id);
            $role->update([
                'name' => $request->name ?? $role->name,
                'descripcion' => $request->descripcion,
                'nivel' => $request->nivel,
                'guard_name' => 'web'
            ]);
            return response()->json($role, 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Error al actualizar: ' . $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $role = Role::findOrFail($id);
            $role->delete();
            return response()->json(['message' => 'Eliminado'], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'No se puede eliminar un rol en uso'], 500);
        }
    }
}