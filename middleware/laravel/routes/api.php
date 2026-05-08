<?php

use App\Http\Controllers\StorageController;
use Illuminate\Support\Facades\Route;

Route::get('/storage/{userId}/stats', [StorageController::class, 'getStats']);
Route::post('/storage/{userId}/quota', [StorageController::class, 'updateQuota']);

Route::get('/health', fn () => response()->json([
    'service' => 'hcos-laravel-shadow-nexus',
    'status'  => 'online',
]));
