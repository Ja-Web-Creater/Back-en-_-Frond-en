<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Office;
use Illuminate\Http\Request;

class OfficeController extends Controller
{
    public function index()
    {
        // Retornamos los datos mapeados para React
        $offices = Office::all()->map(function($office) {
            return [
                'id' => $office->id,
                'nombre' => $office->name,
                'piso' => $office->address,
                'estado' => $office->status
            ];
        });
        return response()->json($offices, 200);
    }

    public function store(Request $request)
    {
        // Validamos y guardamos usando los nombres que vienen de React
        $office = Office::create([
            'name'    => $request->nombre,
            'address' => $request->piso,
            'status'  => $request->estado ?? 'Activo',
        ]);

        return response()->json($office, 201);
    }

    public function update(Request $request, $id)
    {
        $office = Office::findOrFail($id);
        $office->update([
            'name'    => $request->nombre,
            'address' => $request->piso,
            'status'  => $request->estado,
        ]);

        return response()->json($office, 200);
    }

    public function destroy($id)
    {
        Office::destroy($id);
        return response()->json(null, 204);
    }
}