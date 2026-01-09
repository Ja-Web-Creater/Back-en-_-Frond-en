<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule; // Se necesita para la validación condicional

class AppointmentController extends Controller
{
    /**
     * Display a listing of the resource.
     * Muestra una lista de todos los recursos (citas) del usuario.
     */
    public function index()
    {
        // Recuperar solo las citas del usuario autenticado, ordenadas por fecha y hora ascendente
        $appointments = Appointment::where('user_id', Auth::id())
            ->orderBy('date', 'asc') // Ordenar primero por fecha
            ->orderBy('time', 'asc') // Luego por hora
            ->get();

        return response()->json([
            'message' => 'Lista de citas recuperada exitosamente.',
            'appointments' => $appointments
        ]);
    }

    /**
     * Store a newly created resource in storage.
     * Almacena un recurso recién creado (cita) en el almacenamiento.
     */
    public function store(Request $request)
    {
        try {
            // 1. Definir las reglas de validación
            $rules = [
                'subject' => ['required', 'string', 'max:255'],
                'details' => ['nullable', 'string'],
                // La fecha debe ser hoy o futura.
                'date' => ['required', 'date', 'after_or_equal:today'],
                'time' => ['required', 'date_format:H:i:s'],
            ];

            // 2. Añadir validación condicional para la hora:
            // Si la fecha proporcionada es HOY, la hora debe ser posterior a la hora actual.
            if ($request->input('date') === now()->toDateString()) {
                // Se usa Rule::after() con un formato específico para validar la hora
                $rules['time'][] = Rule::after(now()->format('H:i:s'));
            }

            // 3. Validar los datos de entrada
            $validatedData = $request->validate($rules);

            // 4. Crear la nueva cita
            $appointment = Appointment::create([
                'user_id' => Auth::id(), // Asignar el ID del usuario autenticado
                'subject' => $validatedData['subject'],
                'details' => $validatedData['details'],
                'date' => $validatedData['date'],
                'time' => $validatedData['time'],
            ]);

            // 5. Devolver una respuesta JSON
            return response()->json([
                'message' => 'Cita creada exitosamente.',
                'appointment' => $appointment
            ], 201); // 201 Created

        } catch (ValidationException $e) {
            // Manejo de errores de validación
            return response()->json([
                'message' => 'Error de validación.',
                'errors' => $e->errors()
            ], 422); // 422 Unprocessable Entity
        }
    }

    /**
     * Display the specified resource.
     * Muestra el recurso (cita) especificado.
     */
    public function show(Appointment $appointment)
    {
        // 1. Verificar si el usuario autenticado es el propietario de la cita
        if ($appointment->user_id !== Auth::id()) {
            return response()->json(['message' => 'No autorizado para ver esta cita.'], 403);
        }

        // 2. Devolver la cita
        return response()->json([
            'message' => 'Cita recuperada exitosamente.',
            'appointment' => $appointment
        ]);
    }

    /**
     * Update the specified resource in storage.
     * Actualiza el recurso (cita) especificado en el almacenamiento.
     */
    public function update(Request $request, Appointment $appointment)
    {
        // 1. Verificar si el usuario autenticado es el propietario de la cita
        if ($appointment->user_id !== Auth::id()) {
            return response()->json(['message' => 'No autorizado para actualizar esta cita.'], 403);
        }

        try {
            // 2. Definir reglas de validación (usamos 'sometimes' para que sean opcionales)
            $rules = [
                'subject' => ['sometimes', 'string', 'max:255'],
                'details' => ['nullable', 'string'],
                'date' => ['sometimes', 'date', 'after_or_equal:today'],
                'time' => ['sometimes', 'date_format:H:i:s'],
            ];

            // 3. Añadir validación condicional para la hora:
            // Si la fecha que se está actualizando (o la fecha actual si no se actualiza) es HOY,
            // la hora debe ser posterior a la hora actual.
            $currentDate = $request->filled('date') ? $request->input('date') : $appointment->date;
            $currentDateString = (new \DateTime($currentDate))->format('Y-m-d');
            
            if ($request->filled('time') && $currentDateString === now()->toDateString()) {
                 // Si se está actualizando la hora Y la fecha es hoy, valida que la hora sea futura.
                 // Se usa Rule::after() con un formato específico para validar la hora
                 $rules['time'][] = Rule::after(now()->format('H:i:s'));
            }

            // 4. Validar los datos
            $validatedData = $request->validate($rules);
            
            // 5. Actualizar la cita con los datos validados
            $appointment->update($validatedData);

            // 6. Devolver la cita actualizada
            return response()->json([
                'message' => 'Cita actualizada exitosamente.',
                'appointment' => $appointment
            ]);

        } catch (ValidationException $e) {
            // Manejo de errores de validación
            return response()->json([
                'message' => 'Error de validación al actualizar.',
                'errors' => $e->errors()
            ], 422);
        }
    }

    /**
     * Remove the specified resource from storage.
     * Elimina el recurso (cita) especificado del almacenamiento.
     */
    public function destroy(Appointment $appointment)
    {
        // 1. Verificar si el usuario autenticado es el propietario de la cita
        if ($appointment->user_id !== Auth::id()) {
            return response()->json(['message' => 'No autorizado para eliminar esta cita.'], 403);
        }

        // 2. Eliminar la cita
        $appointment->delete();

        // 3. Devolver una respuesta sin contenido (No Content)
        return response()->json(['message' => 'Cita eliminada exitosamente.'], 204);
    }
}