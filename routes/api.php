<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PropriedadeController;
use Illuminate\Support\Facades\Route;

// Rotas públicas
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Rotas protegidas por token Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/propriedades', [PropriedadeController::class, 'index']);
    Route::post('/propriedades', [PropriedadeController::class, 'store']);
    Route::put('/propriedades/{propriedade}', [PropriedadeController::class, 'update']);
});