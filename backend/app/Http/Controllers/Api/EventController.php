<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEventRequest;
use App\Http\Requests\UpdateEventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class EventController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return EventResource::collection(
            Event::orderBy('date')->get()
        );
    }

    public function store(StoreEventRequest $request): EventResource
    {
        $event = Event::create($request->validated());

        return new EventResource($event);
    }

    public function show(Event $event): EventResource
    {
        return new EventResource($event);
    }

    public function update(UpdateEventRequest $request, Event $event): EventResource
    {
        $event->update($request->validated());

        return new EventResource($event);
    }

    public function destroy(Event $event): JsonResponse
    {
        $event->delete();

        return response()->json(null, 204);
    }

    public function register(Event $event): EventResource
    {
        DB::transaction(function () use ($event) {
            $event->lockForUpdate()->first();
            $event->increment('registration_count');
        });

        return new EventResource($event->fresh());
    }

    public function cancelRegistration(Event $event): EventResource
    {
        DB::transaction(function () use ($event) {
            $locked = Event::lockForUpdate()->find($event->id);

            if ($locked->registration_count > 0) {
                $locked->decrement('registration_count');
            }
        });

        return new EventResource($event->fresh());
    }
}
