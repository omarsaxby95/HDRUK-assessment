<?php

namespace Database\Seeders;

use App\Models\Event;
use Illuminate\Database\Seeder;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        $events = [
            ['name' => 'Annual Tech Summit', 'date' => '2026-08-15', 'registration_count' => 42],
            ['name' => 'Data Science Workshop', 'date' => '2026-09-03', 'registration_count' => 18],
            ['name' => 'Cloud Architecture Forum', 'date' => '2026-09-20', 'registration_count' => 7],
            ['name' => 'AI & Ethics Symposium', 'date' => '2026-10-11', 'registration_count' => 30],
            ['name' => 'Open Source Hackathon', 'date' => '2026-11-05', 'registration_count' => 0],
        ];

        foreach ($events as $data) {
            Event::create($data);
        }
    }
}
