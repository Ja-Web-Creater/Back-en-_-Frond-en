<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController; // Asegúrate de importar tu controlador

// Rutas de autenticación que no requieren un token
Route::post('login', [AuthController::class, 'login']);

// Rutas protegidas (si tienes)
// Route::middleware('auth:sanctum')->group(function () {
//     Route::post('logout', [AuthController::class, 'logout']);
// });