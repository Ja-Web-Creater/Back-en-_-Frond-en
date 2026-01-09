<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    // Ver todas las citas (con datos de médico y paciente)
    public function index()
    {
        $appointments = Appointment::with(['patient', 'doctor'])->get();
        return response()->json($appointments, 200);
    }

    // Crear una nueva cita
    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id'  => 'required|exists:doctors,id',
            'fecha_hora' => 'required|date',
            'motivo'     => 'required|string|max:255',
        ]);

        $appointment = Appointment::create([
            'patient_id' => $request->patient_id,
            'doctor_id'  => $request->doctor_id,
            'fecha_hora' => $request->fecha_hora,
            'motivo'     => $request->motivo,
            'estado'     => 'Pendiente'
        ]);

        return response()->json([
            'message' => 'Cita agendada correctamente',
            'data' => $appointment->load(['patient', 'doctor'])
        ], 201);
    }

    // Ver una cita específica
    public function show($id)
    {
        $appointment = Appointment::with(['patient', 'doctor'])->find($id);
        if (!$appointment) return response()->json(['message' => 'Cita no encontrada'], 404);
        return response()->json($appointment, 200);
    }
}