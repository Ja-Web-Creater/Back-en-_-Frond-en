<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class CheckUserRole
{
    /**
     * Maneja una solicitud entrante y verifica si el usuario tiene un rol permitido.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string|array $roles  Los roles permitidos (ej: 'admin', 'gerente').
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1. Verificar si el usuario está autenticado
        if (! Auth::check()) {
            // Error 401: No autenticado
            return response()->json(['message' => 'Unauthorized: Se requiere autenticación.'], 401);
        }

        $user = Auth::user();

        // 2. Comprobar si el campo 'role' del usuario está entre los roles permitidos
        if (! in_array($user->role, $roles)) {
            // Error 403: Prohibido
            return response()->json(['message' => 'Forbidden: No tienes el rol requerido para esta acción.'], 403);
        }

        return $next($request);
    }
}