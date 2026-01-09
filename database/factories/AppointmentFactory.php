<?php

namespace Database\Factories;

use App\Models\Appointment;
use App\Models\User; // Asegúrate de importar el modelo User
use Illuminate\Database\Eloquent\Factories\Factory;

class AppointmentFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Appointment::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Genera tiempos de cita con una duración aleatoria de 1 a 3 horas
        $startTime = $this->faker->dateTimeBetween('now', '+1 month');
        $endTime = clone $startTime;
        $endTime->modify('+' . $this->faker->numberBetween(1, 3) . ' hours');

        return [
            // Asegúrate de que este campo exista en tu tabla 'appointments'
            // Y que tenga una llave foránea a la tabla 'users'
            'user_id' => User::factory(),
            'title' => $this->faker->sentence(4),
            'description' => $this->faker->paragraph(2),
            'start_time' => $startTime->format('Y-m-d H:i:s'),
            'end_time' => $endTime->format('Y-m-d H:i:s'),
            'status' => $this->faker->randomElement(['pending', 'confirmed', 'cancelled']),
        ];
    }
}