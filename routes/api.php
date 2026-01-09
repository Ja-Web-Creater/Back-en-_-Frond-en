<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\OfficeController;
use App\Http\Controllers\Api\PacienteController;
use App\Http\Controllers\Api\ExpedienteController;
use App\Http\Controllers\Api\CitaController;
use App\Http\Controllers\Api\RecetaController;
use App\Http\Controllers\Api\MedicamentoController;
use App\Http\Controllers\Api\LaboratorioController;

// --- RUTAS DE ADMINISTRACIÓN ---
Route::apiResource('usuarios', UserController::class);

// Definición explícita de roles para asegurar que el POST funcione
Route::get('roles', [RoleController::class, 'index']);
Route::post('roles', [RoleController::class, 'store']); // Esta es la que da 404
Route::put('roles/{id}', [RoleController::class, 'update']);
Route::delete('roles/{id}', [RoleController::class, 'destroy']);

Route::apiResource('clinicas', OfficeController::class);

// --- RESTO DE RUTAS ---
Route::apiResource('pacientes', PacienteController::class);
Route::apiResource('expedientes', ExpedienteController::class);
Route::post('expedientes/{id}/notas', [ExpedienteController::class, 'addNote']);
Route::apiResource('citas', CitaController::class);
Route::apiResource('recetas', RecetaController::class);
Route::apiResource('medicamentos', MedicamentoController::class);
Route::apiResource('laboratorios', LaboratorioController::class);