<?php

use App\Http\Controllers\Api\EventController;
use Illuminate\Support\Facades\Route;

Route::apiResource('events', EventController::class);
Route::post('events/{event}/register', [EventController::class, 'register']);
Route::delete('events/{event}/register', [EventController::class, 'cancelRegistration']);
