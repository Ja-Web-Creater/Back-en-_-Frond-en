<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicamento; // <--- Importación crucial
use Illuminate\Http\Request;

class MedicamentoController extends Controller
{
    /**
     * Listar todos los medicamentos.
     */
    public function index()
    {
        // Devolvemos todos los medicamentos ordenados por los más recientes
        return response()->json(Medicamento::orderBy('id', 'desc')->get());
    }

    /**
     * Guardar un nuevo medicamento en la base de datos.
     */
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'nombre'           => 'required|string|max:255',
            'codigo'           => 'required|string|unique:medicamentos,codigo',
            'stock'            => 'required|integer|min:0',
            'unidad'           => 'required|string',
            'umbral'           => 'required|integer|min:0',
            'fecha_expiracion' => 'required|date',
            'proveedor'        => 'nullable|string',
            'ubicacion'        => 'nullable|string',
        ]);

        $medicamento = Medicamento::create($validatedData);

        return response()->json($medicamento, 201);
    }

    /**
     * Mostrar un medicamento específico.
     */
    public function show(string $id)
    {
        $medicamento = Medicamento::findOrFail($id);
        return response()->json($medicamento);
    }

    /**
     * Actualizar un medicamento existente.
     */
    public function update(Request $request, string $id)
    {
        $medicamento = Medicamento::findOrFail($id);

        $validatedData = $request->validate([
            'nombre'           => 'required|string|max:255',
            // El código debe ser único, pero ignoramos el ID actual
            'codigo'           => 'required|string|unique:medicamentos,codigo,' . $id,
            'stock'            => 'required|integer|min:0',
            'unidad'           => 'required|string',
            'umbral'           => 'required|integer|min:0',
            'fecha_expiracion' => 'required|date',
            'proveedor'        => 'nullable|string',
            'ubicacion'        => 'nullable|string',
        ]);

        $medicamento->update($validatedData);

        return response()->json($medicamento);
    }

    /**
     * Eliminar un medicamento del inventario.
     */
    public function destroy(string $id)
    {
        $medicamento = Medicamento::findOrFail($id);
        $medicamento->delete();

        return response()->json(['message' => 'Medicamento eliminado correctamente']);
    }
}