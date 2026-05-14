<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\IncidentController;
use App\Http\Controllers\SubmissionController;
use App\Http\Controllers\UserController;

// Public Route: Open for devices attempting to authenticate
Route::post('/v1/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/v1/web-auth/login', [AuthController::class, 'webLogin'])->middleware('throttle:5,1');

// Protected Routes: Require a valid Sanctum token
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/v1/auth/logout', [AuthController::class, 'logout']);

    Route::middleware('role:agent')->group(function () {
        Route::post('/v1/submissions', [SubmissionController::class, 'store']);
        Route::post('/v1/incidents', [IncidentController::class, 'store']);
    });

    // Admin-only: User management + ward selector
    Route::middleware('role:admin')->group(function () {
        Route::get('/v1/admin/users', [UserController::class, 'index']);
        Route::post('/v1/admin/users', [UserController::class, 'store']);
        Route::put('/v1/admin/users/{id}', [UserController::class, 'update']);
        Route::post('/v1/admin/users/{id}/toggle-active', [UserController::class, 'toggleActive']);
        Route::post('/v1/admin/users/{id}/reset-device', [UserController::class, 'resetDevice']);
        Route::get('/v1/admin/wards', [UserController::class, 'wards']);
    });

    Route::middleware('role:supervisor,admin')->group(function () {
        Route::get('/v1/submissions/pending', [SubmissionController::class, 'getPendingSubmissions']);
        Route::put('/v1/submissions/{id}/verify', [SubmissionController::class, 'verify']);
        Route::get('/v1/incidents/active', [IncidentController::class, 'getActiveIncidents']);
        Route::put('/v1/incidents/{id}/dispatch', [IncidentController::class, 'dispatch']);
    });
});