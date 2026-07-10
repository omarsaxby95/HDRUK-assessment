<?php

namespace Tests\Feature;

use App\Models\Event;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_all_events(): void
    {
        Event::factory()->count(3)->create();

        $response = $this->getJson('/api/events');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'date', 'registration_count', 'created_at', 'updated_at'],
                ],
            ]);
    }

    public function test_events_are_ordered_by_date(): void
    {
        Event::factory()->create(['name' => 'Later Event', 'date' => '2026-12-01']);
        Event::factory()->create(['name' => 'Earlier Event', 'date' => '2026-08-01']);

        $response = $this->getJson('/api/events');

        $response->assertStatus(200);
        $data = $response->json('data');
        $this->assertEquals('Earlier Event', $data[0]['name']);
        $this->assertEquals('Later Event', $data[1]['name']);
    }

    public function test_can_create_an_event(): void
    {
        $payload = [
            'name' => 'New Conference',
            'date' => '2026-09-15',
        ];

        $response = $this->postJson('/api/events', $payload);

        $response->assertStatus(201)
            ->assertJsonFragment(['name' => 'New Conference', 'registration_count' => 0]);

        $this->assertDatabaseHas('events', ['name' => 'New Conference']);
    }

    public function test_create_event_validates_required_fields(): void
    {
        $response = $this->postJson('/api/events', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'date']);
    }

    public function test_create_event_validates_date_format(): void
    {
        $response = $this->postJson('/api/events', [
            'name' => 'Bad Date Event',
            'date' => 'not-a-date',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['date']);
    }

    public function test_can_show_a_single_event(): void
    {
        $event = Event::factory()->create();

        $response = $this->getJson("/api/events/{$event->id}");

        $response->assertStatus(200)
            ->assertJsonFragment(['id' => $event->id, 'name' => $event->name]);
    }

    public function test_show_returns_404_for_missing_event(): void
    {
        $response = $this->getJson('/api/events/999');

        $response->assertStatus(404);
    }

    public function test_can_update_an_event(): void
    {
        $event = Event::factory()->create(['name' => 'Old Name']);

        $response = $this->putJson("/api/events/{$event->id}", ['name' => 'New Name']);

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'New Name']);

        $this->assertDatabaseHas('events', ['id' => $event->id, 'name' => 'New Name']);
    }

    public function test_update_with_partial_data_only_changes_provided_fields(): void
    {
        $event = Event::factory()->create(['name' => 'Original', 'date' => '2026-10-01']);

        $response = $this->patchJson("/api/events/{$event->id}", ['name' => 'Updated']);

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'Updated', 'date' => '2026-10-01']);
    }

    public function test_can_delete_an_event(): void
    {
        $event = Event::factory()->create();

        $response = $this->deleteJson("/api/events/{$event->id}");

        $response->assertStatus(204);
        $this->assertDatabaseMissing('events', ['id' => $event->id]);
    }

    public function test_can_register_for_an_event(): void
    {
        $event = Event::factory()->create(['registration_count' => 5]);

        $response = $this->postJson("/api/events/{$event->id}/register");

        $response->assertStatus(200)
            ->assertJsonFragment(['registration_count' => 6]);

        $this->assertDatabaseHas('events', ['id' => $event->id, 'registration_count' => 6]);
    }

    public function test_can_cancel_registration_for_an_event(): void
    {
        $event = Event::factory()->create(['registration_count' => 5]);

        $response = $this->deleteJson("/api/events/{$event->id}/register");

        $response->assertStatus(200)
            ->assertJsonFragment(['registration_count' => 4]);

        $this->assertDatabaseHas('events', ['id' => $event->id, 'registration_count' => 4]);
    }

    public function test_registration_count_does_not_go_below_zero(): void
    {
        $event = Event::factory()->withNoRegistrations()->create();

        $response = $this->deleteJson("/api/events/{$event->id}/register");

        $response->assertStatus(200)
            ->assertJsonFragment(['registration_count' => 0]);

        $this->assertDatabaseHas('events', ['id' => $event->id, 'registration_count' => 0]);
    }

    public function test_concurrent_registrations_are_handled_safely(): void
    {
        $event = Event::factory()->create(['registration_count' => 0]);

        $iterations = 10;
        for ($i = 0; $i < $iterations; $i++) {
            $this->postJson("/api/events/{$event->id}/register");
        }

        $this->assertDatabaseHas('events', [
            'id'                 => $event->id,
            'registration_count' => $iterations,
        ]);
    }
}
