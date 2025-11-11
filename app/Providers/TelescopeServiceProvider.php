<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

/**
 * Telescope Service Provider.
 * 
 * This provider will only be active when Laravel Telescope is installed.
 * To install Telescope, run: composer require laravel/telescope --dev
 */
class TelescopeServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        if (! $this->isTelescopeInstalled()) {
            return;
        }

        // Telescope::night();

        $this->hideSensitiveRequestDetails();

        $isLocal = $this->app->environment('local');

        /** @phpstan-ignore-next-line */
        \Laravel\Telescope\Telescope::filter(function ($entry) use ($isLocal) {
            /** @var \Laravel\Telescope\IncomingEntry $entry */
            return $isLocal ||
                   $entry->isReportableException() ||
                   $entry->isFailedRequest() ||
                   $entry->isFailedJob() ||
                   $entry->isScheduledTask() ||
                   $entry->hasMonitoredTag();
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (! $this->isTelescopeInstalled()) {
            return;
        }

        $this->gate();
    }

    /**
     * Check if Telescope is installed.
     */
    protected function isTelescopeInstalled(): bool
    {
        return class_exists(\Laravel\Telescope\Telescope::class);
    }

    /**
     * Prevent sensitive request details from being logged by Telescope.
     */
    protected function hideSensitiveRequestDetails(): void
    {
        if ($this->app->environment('local')) {
            return;
        }

        /** @phpstan-ignore-next-line */
        \Laravel\Telescope\Telescope::hideRequestParameters(['_token']);

        /** @phpstan-ignore-next-line */
        \Laravel\Telescope\Telescope::hideRequestHeaders([
            'cookie',
            'x-csrf-token',
            'x-xsrf-token',
        ]);
    }

    /**
     * Register the Telescope gate.
     *
     * This gate determines who can access Telescope in non-local environments.
     */
    protected function gate(): void
    {
        Gate::define('viewTelescope', function ($user) {
            return in_array($user->email, [
                //
            ]);
        });
    }
}
