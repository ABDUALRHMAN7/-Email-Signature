<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
|
| Here are the routes for authentication. These routes handle login
| and logout functionality.
|
*/

// Login routes are handled by Fortify, but we override the view
Route::get('login', [AuthenticatedSessionController::class, 'create'])
    ->name('login');

// Logout route (requires authentication)
Route::middleware('auth')->group(function () {
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
});

