<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    public function index()
    {
        return response()->json(Doctor::where('activo', true)->get(), 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'especialidad' => 'required|string',
            'cedula_profesional' => 'required|unique:doctors',
            'email' => 'required|email|unique:doctors',
        ]);

        $doctor = Doctor::create($request->all());
        return response()->json(['message' => 'Médico registrado', 'data' => $doctor], 201);
    }

    public function show($id)
    {
        $doctor = Doctor::find($id);
        if (!$doctor) return response()->json(['message' => 'Médico no encontrado'], 404);
        return response()->json($doctor, 200);
    }

    public function update(Request $request, $id)
    {
        $doctor = Doctor::find($id);
        if (!$doctor) return response()->json(['message' => 'Médico no encontrado'], 404);

        $request->validate([
            'cedula_profesional' => 'unique:doctors,cedula_profesional,' . $id,
            'email' => 'email|unique:doctors,email,' . $id,
        ]);

        $doctor->update($request->all());
        return response()->json(['message' => 'Datos actualizados', 'data' => $doctor], 200);
    }

    public function destroy($id)
    {
        $doctor = Doctor::find($id);
        if (!$doctor) return response()->json(['message' => 'Médico no encontrado'], 404);

        // En lugar de borrarlo, podemos desactivarlo para mantener historial médico
        $doctor->update(['activo' => false]);
        return response()->json(['message' => 'Médico desactivado del sistema'], 200);
    }
}