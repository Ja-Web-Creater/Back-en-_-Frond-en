<?php

namespace App\Http\Controllers\Api; // <-- REVISA QUE DIGA ESTO EXACTAMENTE



use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Clinica;

class ClinicaController extends Controller
{
    public function index()
    {
        try {
            return response()->json(Clinica::all(), 200);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $clinica = Clinica::create($request->all());
            return response()->json($clinica, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $clinica = Clinica::findOrFail($id);
        $clinica->update($request->all());
        return response()->json($clinica, 200);
    }

    public function destroy($id)
    {
        Clinica::destroy($id);
        return response()->json(null, 204);
    }
}