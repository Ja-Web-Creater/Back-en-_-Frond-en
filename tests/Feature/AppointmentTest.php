<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class AppointmentTest extends TestCase
{
    // Usa RefreshDatabase para migrar la base de datos antes de cada test
    use RefreshDatabase;

    /**
     * @test
     * Prueba: Un usuario autenticado puede ver la lista de sus propias citas.
     */
    public function authenticated_user_can_view_their_own_appointments_list()
    {
        // 1. Configuración: Crea un usuario y lo autentica.
        $user = User::factory()->create();
        $this->actingAs($user);

        // 2. Crea 2 citas para el usuario (estas deben aparecer)
        $appointment1 = Appointment::factory()->create(['user_id' => $user->id, 'title' => 'Cita de Prueba 1']);
        $appointment2 = Appointment::factory()->create(['user_id' => $user->id, 'title' => 'Cita de Prueba 2']);

        // 3. Crea una cita para otro usuario (esta NO debe aparecer)
        $otherUser = User::factory()->create();
        $otherAppointment = Appointment::factory()->create(['user_id' => $otherUser->id, 'title' => 'Cita de Otro']);

        // 4. Ejecución: Haz una solicitud GET al endpoint de índice.
        $response = $this->getJson('/api/appointments');

        // 5. Asersión: Verifica el estado y el contenido.
        $response->assertStatus(200);

        // Debe contener las citas del usuario autenticado
        $response->assertJsonCount(2, 'data');
        $response->assertJsonFragment(['title' => 'Cita de Prueba 1']);
        $response->assertJsonFragment(['title' => 'Cita de Prueba 2']);

        // NO debe contener la cita del otro usuario
        $response->assertJsonMissing(['title' => 'Cita de Otro']);
    }

    /**
     * @test
     * Prueba: Un invitado (usuario no autenticado) no puede acceder a la lista de citas.
     */
    public function guest_cannot_view_appointments_list()
    {
        // 1. Ejecución: Haz una solicitud GET sin autenticación.
        $response = $this->getJson('/api/appointments');

        // 2. Asersión: Debe devolver un error de no autenticado (401).
        $response->assertStatus(401);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado puede crear una nueva cita.
     */
    public function authenticated_user_can_create_an_appointment()
    {
        // 1. Configuración: Crea y autentica un usuario.
        $user = User::factory()->create();
        $this->actingAs($user);

        // Datos para la nueva cita
        $appointmentData = [
            'title' => 'Reunión de planificación',
            'description' => 'Discutir los objetivos del Q4.',
            'start_time' => now()->addDay()->toDateTimeString(),
            'end_time' => now()->addDay()->addHour()->toDateTimeString(),
        ];

        // 2. Ejecución: Haz una solicitud POST para crear la cita.
        $response = $this->postJson('/api/appointments', $appointmentData);

        // 3. Asersión: Verifica el estado, la estructura de la respuesta y la persistencia en la BD.
        $response->assertStatus(201); // Created
        $response->assertJsonFragment(['title' => 'Reunión de planificación']);

        $this->assertDatabaseHas('appointments', [
            'user_id' => $user->id,
            'title' => 'Reunión de planificación',
        ]);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado puede ver una de sus propias citas.
     */
    public function authenticated_user_can_view_their_own_appointment()
    {
        // 1. Configuración: Crea un usuario y su cita.
        $user = User::factory()->create();
        $this->actingAs($user);
        $appointment = Appointment::factory()->create(['user_id' => $user->id, 'title' => 'Cita Importante']);

        // 2. Ejecución: Solicita ver la cita.
        $response = $this->getJson("/api/appointments/{$appointment->id}");

        // 3. Asersión: Verifica que se pueda ver y contenga el título.
        $response->assertStatus(200);
        $response->assertJsonFragment(['title' => 'Cita Importante']);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado no puede ver una cita que pertenece a otro usuario.
     */
    public function authenticated_user_cannot_view_others_appointment()
    {
        // 1. Configuración: Crea 2 usuarios y una cita para el segundo.
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $this->actingAs($user);

        $otherAppointment = Appointment::factory()->create(['user_id' => $otherUser->id, 'title' => 'Secreto']);

        // 2. Ejecución: El primer usuario intenta ver la cita del segundo.
        $response = $this->getJson("/api/appointments/{$otherAppointment->id}");

        // 3. Asersión: Debe devolver un error de no encontrado (404) o prohibido (403). Usaremos 403 (Forbidden) ya que la política de autorización debe aplicarse.
        $response->assertStatus(403);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado puede actualizar una de sus propias citas.
     */
    public function authenticated_user_can_update_their_own_appointment()
    {
        // 1. Configuración: Crea un usuario y su cita.
        $user = User::factory()->create();
        $this->actingAs($user);
        $appointment = Appointment::factory()->create(['user_id' => $user->id, 'title' => 'Título Viejo']);

        // Datos de actualización
        $updateData = [
            'title' => 'Nuevo Título Actualizado',
            'description' => 'Descripción revisada.',
        ];

        // 2. Ejecución: Haz una solicitud PUT para actualizar la cita.
        $response = $this->putJson("/api/appointments/{$appointment->id}", $updateData);

        // 3. Asersión: Verifica el estado y que los datos se hayan actualizado en la BD.
        $response->assertStatus(200);
        $response->assertJsonFragment(['title' => 'Nuevo Título Actualizado']);

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'title' => 'Nuevo Título Actualizado',
            'description' => 'Descripción revisada.',
        ]);
        $this->assertDatabaseMissing('appointments', ['title' => 'Título Viejo']);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado no puede actualizar una cita que pertenece a otro usuario.
     */
    public function authenticated_user_cannot_update_others_appointment()
    {
        // 1. Configuración: Crea 2 usuarios y una cita para el segundo.
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $this->actingAs($user);

        $otherAppointment = Appointment::factory()->create(['user_id' => $otherUser->id, 'title' => 'Intocable']);

        // 2. Ejecución: El primer usuario intenta actualizar la cita del segundo.
        $response = $this->putJson("/api/appointments/{$otherAppointment->id}", ['title' => 'Intentando cambiar']);

        // 3. Asersión: Debe devolver un error de prohibido (403).
        $response->assertStatus(403);
        $this->assertDatabaseHas('appointments', ['title' => 'Intocable']);
        $this->assertDatabaseMissing('appointments', ['title' => 'Intentando cambiar']);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado puede eliminar una de sus propias citas.
     */
    public function authenticated_user_can_delete_their_own_appointment()
    {
        // 1. Configuración: Crea un usuario y su cita.
        $user = User::factory()->create();
        $this->actingAs($user);
        $appointment = Appointment::factory()->create(['user_id' => $user->id, 'title' => 'Para Eliminar']);

        // 2. Ejecución: Haz una solicitud DELETE.
        $response = $this->deleteJson("/api/appointments/{$appointment->id}");

        // 3. Asersión: Verifica el estado y que la cita ya no exista en la BD.
        $response->assertStatus(204); // No Content

        $this->assertDatabaseMissing('appointments', ['id' => $appointment->id, 'title' => 'Para Eliminar']);
    }

    /**
     * @test
     * Prueba: Un usuario autenticado no puede eliminar una cita que pertenece a otro usuario.
     */
    public function authenticated_user_cannot_delete_others_appointment()
    {
        // 1. Configuración: Crea 2 usuarios y una cita para el segundo.
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $this->actingAs($user);

        $otherAppointment = Appointment::factory()->create(['user_id' => $otherUser->id, 'title' => 'Superviviente']);

        // 2. Ejecución: El primer usuario intenta eliminar la cita del segundo.
        $response = $this->deleteJson("/api/appointments/{$otherAppointment->id}");

        // 3. Asersión: Debe devolver un error de prohibido (403) y la cita debe seguir en la BD.
        $response->assertStatus(403);
        $this->assertDatabaseHas('appointments', ['title' => 'Superviviente']);
    }

    /**
     * @test
     * Prueba de Validación: El título de la cita es requerido al crear.
     */
    public function title_is_required_when_creating_appointment()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->postJson('/api/appointments', [
            'title' => '', // Título vacío
            'start_time' => now()->addDay()->toDateTimeString(),
            'end_time' => now()->addDay()->addHour()->toDateTimeString(),
        ]);

        $response->assertStatus(422); // Validation Error
        $response->assertJsonValidationErrors('title');
    }

    /**
     * @test
     * Prueba de Validación: start_time es requerido y debe ser una fecha/hora válida.
     */
    public function start_time_must_be_a_valid_datetime()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        // 1. start_time faltante
        $response = $this->postJson('/api/appointments', [
            'title' => 'Test',
            'start_time' => '',
            'end_time' => now()->addDay()->addHour()->toDateTimeString(),
        ]);
        $response->assertStatus(422)->assertJsonValidationErrors('start_time');

        // 2. start_time inválido
        $response = $this->postJson('/api/appointments', [
            'title' => 'Test',
            'start_time' => 'esto no es una fecha',
            'end_time' => now()->addDay()->addHour()->toDateTimeString(),
        ]);
        $response->assertStatus(422)->assertJsonValidationErrors('start_time');
    }

    /**
     * @test
     * Prueba de Validación: end_time debe ser posterior a start_time.
     */
    public function end_time_must_be_after_start_time()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $startTime = now()->addDays(2)->toDateTimeString();
        $endTimeBeforeStart = now()->addDays(1)->toDateTimeString(); // ¡Antes de start_time!

        $response = $this->postJson('/api/appointments', [
            'title' => 'Test Time',
            'start_time' => $startTime,
            'end_time' => $endTimeBeforeStart,
        ]);

        $response->assertStatus(422); // Validation Error
        $response->assertJsonValidationErrors('end_time');
    }
}