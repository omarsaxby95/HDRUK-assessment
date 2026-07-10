<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

class EventFactory extends Factory
{
    protected $model = Event::class;

    public function definition(): array
    {
        return [
            'name'               => $this->faker->sentence(3, false),
            'date'               => $this->faker->dateTimeBetween('now', '+1 year')->format('Y-m-d'),
            'registration_count' => $this->faker->numberBetween(0, 100),
        ];
    }

    public function withNoRegistrations(): static
    {
        return $this->state(['registration_count' => 0]);
    }
}
