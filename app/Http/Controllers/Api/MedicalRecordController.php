<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use App\Models\ConsultationNote;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
    /**
     * Listar todos los expedientes con sus notas de consulta.
     */
    public function index()
    {
        // Cargamos la relación 'consultationNotes' para enviarla al Frontend
        return response()->json(MedicalRecord::with('consultationNotes')->orderBy('id', 'desc')->get());
    }

    /**
     * Crear un nuevo expediente.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'            => 'required|string|max:255',
            'dob'             => 'required|date',
            'gender'          => 'required|string',
            'allergies'       => 'nullable|string',
            'chronicDiseases' => 'nullable|string',
            'pastSurgeries'   => 'nullable|string',
        ]);

        // Generar ID de paciente único (P0001, P0002...)
        $count = MedicalRecord::count() + 1;
        $data['patientId'] = 'P' . str_pad($count, 4, '0', STR_PAD_LEFT);

        $record = MedicalRecord::create($data);
        
        return response()->json($record, 201);
    }

    /**
     * Ver un expediente específico con su historial.
     */
    public function show($id)
    {
        $record = MedicalRecord::with('consultationNotes')->findOrFail($id);
        return response()->json($record);
    }

    /**
     * Actualizar los datos de un expediente (Editar).
     */
    public function update(Request $request, $id)
    {
        $record = MedicalRecord::findOrFail($id);

        $data = $request->validate([
            'name'            => 'required|string|max:255',
            'dob'             => 'required|date',
            'gender'          => 'required|string',
            'allergies'       => 'nullable|string',
            'chronicDiseases' => 'nullable|string',
            'pastSurgeries'   => 'nullable|string',
        ]);

        $record->update($data);

        return response()->json($record);
    }

    /**
     * Agregar una nota de consulta vinculada a un expediente.
     */
    public function addNote(Request $request, $id)
    {
        $record = MedicalRecord::findOrFail($id);

        $noteData = $request->validate([
            'date'      => 'required|date',
            'reason'    => 'required|string|max:255',
            'diagnosis' => 'required|string',
            'treatment' => 'required|string',
        ]);

        // Creamos la nota usando la relación definida en el modelo
        $note = $record->consultationNotes()->create($noteData);

        return response()->json($note, 201);
    }

    /**
     * Eliminar un expediente y sus notas (por cascada).
     */
    public function destroy($id)
    {
        $record = MedicalRecord::findOrFail($id);
        $record->delete(); 
        
        return response()->json(['message' => 'Expediente eliminado con éxito']);
    }
}