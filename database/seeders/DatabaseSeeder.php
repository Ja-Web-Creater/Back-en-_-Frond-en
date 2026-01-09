<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Crear usuario para Login
        User::create([
            'name' => 'Javier Admin',
            'email' => 'admin@ejemplo.com',
            'password' => Hash::make('password123'),
        ]);

        // 2. Crear un Médico
        Doctor::create([
            'nombre' => 'Juan',
            'apellido' => 'Pérez',
            'especialidad' => 'Cardiología',
            'cedula_profesional' => '12345678',
            'email' => 'juan.perez@hospital.com',
        ]);

        // 3. Crear un Paciente
        Patient::create([
            'nombre' => 'Ana',
            'apellido' => 'García',
            'email' => 'ana.garcia@email.com',
        ]);
    }
}