<?php

namespace App\Providers;

// use Illuminate\Support\Facades\Gate;
use App\Models\Signature;
use App\Models\User;
use App\Policies\SignaturePolicy;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Signature::class => SignaturePolicy::class,
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        ResetPassword::createUrlUsing(function (User $admin, string $token) {
            return route('password.reset', ['token' => $token]);
        });

        Gate::before(function ($user, $ability) {
            return $user->getAllPermissions()->where('name', $ability)->count() ? true : null;
        });
    }
}
