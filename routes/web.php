<?php

use App\Http\Controllers\LocaleController;
use App\Http\Controllers\SignatureController;
use App\Http\Controllers\Admin\SignatureAdminController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::middleware('auth')->group(function () {
    Route::get('/', function () {
        $signature = \App\Models\Signature::where('user_id', Auth::id())->first();

        return Inertia::render('Welcome', [
            'canRegister' => Features::enabled(Features::registration()),
            'signature' => $signature,
        ]);
    })->name('home');

    // Signatures routes for authenticated users
    Route::get('/signatures', [SignatureController::class, 'index'])->name('signatures.index');

    // Admin routes
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('signatures', SignatureAdminController::class)->only(['index', 'show', 'destroy']);
    });
});

Route::get('/locale/{locale}', [LocaleController::class, 'switch'])->name('locale.switch');

Route::middleware('auth')->group(function () {
    Route::resource('signatures', SignatureController::class)->only(['store', 'update']);
});

// Auth routes are now in routes/auth.php
