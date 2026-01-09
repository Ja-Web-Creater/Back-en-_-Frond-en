<?php

return [

    'defaults' => [
        'guard' => 'web',
        'passwords' => 'users',
    ],

    'guards' => [
        'web' => [
            'driver' => 'session', // Usar 'driver' => 'session' para autenticación web
            'provider' => 'users',
        ],

        'api' => [
            // ¡Esta es la corrección principal! El driver para el guard 'api' debe ser 'sanctum'.
            'driver' => 'sanctum', 
            'provider' => 'users',
            // 'hash' => false, // Esto es opcional, pero Laravel Sanctum generalmente lo maneja. Lo dejamos si lo necesitas.
        ],
    ],

    'providers' => [
        'users' => [
            // El provider usa el driver 'eloquent'
            'driver' => 'eloquent',
            'model' => App\Models\User::class,
        ],

        // Si tuvieras un provider basado en base de datos sin Eloquent, iría aquí:
        // 'users_db' => [
        //     'driver' => 'database',
        //     'table' => 'users',
        // ],
    ],

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => 'password_resets',
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    'password_timeout' => 10800,

];