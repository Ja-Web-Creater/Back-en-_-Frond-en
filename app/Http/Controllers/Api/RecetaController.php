<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Receta;
use Illuminate\Http\Request;

class RecetaController extends Controller
{
    public function index()
    {
        // Devolvemos las recetas más recientes primero
        return response()->json(Receta::orderBy('id', 'desc')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'paciente_id' => 'required',
            'paciente' => 'required',
            'medico' => 'required',
            'fecha_emision' => 'required|date',
            'contenido' => 'required',
        ]);

        $receta = Receta::create($request->all());
        return response()->json($receta, 201);
    }

    public function show($id)
    {
        $receta = Receta::findOrFail($id);
        return response()->json($receta);
    }

    public function update(Request $request, $id)
    {
        $receta = Receta::findOrFail($id);
        $receta->update($request->all());
        return response()->json($receta);
    }

    public function destroy($id)
    {
        Receta::destroy($id);
        return response()->json(['message' => 'Receta eliminada']);
    }
}