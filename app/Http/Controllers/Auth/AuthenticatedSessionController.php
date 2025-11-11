<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use MajmaahUniversity\GeneralServices\Nafaz\Facades\NafazFacade;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create()
    {
        if (env('ENABLE_NAFAZ_LOGIN')) {
            return NafazFacade::login(env('NAFAZ_REDIRECT_URI'));
        }

        return Inertia::render('auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return redirect()->intended('/');
    }

    // public function ssoAuthorize(Request $request)
    // {
    //     $user = User::where('email', $request->mail)->first();
    //     if (!$user)
    //         return Inertia::render('Errors/401');

    //     if (!$user->roles->count())
    //         $user->syncRoles('employee');

    //     Auth::login($user, true);
    //     $request->session()->regenerate();
    //     return to_route('dashboard');
    // }

    /**
     * Handle Nafaz authorization.
     *
     * @return \Illuminate\Http\RedirectResponse
     */
    public function NafazAuthorize(Request $request)
    {
        $nationalIdOrEmail = $request->id;

        // Find user by national_id or email
        $user = User::where('national_id', $nationalIdOrEmail)
            ->orWhere('email', $nationalIdOrEmail)
            ->first();

        if (! $user) {
            // Handle the case where user creation or retrieval failed
            return redirect()->back()->withErrors(['error' => 'Unable to authorize user.']);
        }

        // Regenerate the session and log in the user
        Auth::login($user, true);
        $request->session()->regenerate();

        // Determine the redirect route based on the user's is_admin property
        return to_route('dashboard');
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request)
    {
        try {
            $request->user()->pushSubscriptions()->delete();
        } catch (\Illuminate\Database\QueryException $e) {
            // Silently handle if push_subscriptions table doesn't exist
        }

        Auth::logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return ! env('ENABLE_NAFAZ_LOGIN') ? redirect('/') : Inertia::location(env('APP_URL').'/nafaz-logout');
    }

    private function activeAzureLogin(): bool
    {
        if (config('app.env') === 'production') {
            return true;
        }
        if (request('easy_login') === config('auth.easy_login_token')) {
            return false;
        }

        return config('auth.login_method') === 'nafaz';
    }
}
