<?php
namespace App\Providers;

use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;

class AppServiceProvider extends ServiceProvider
{

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (config('app.ssl')) {
            URL::forceScheme('https');
        }

        // Register ActivityLogger macro if Spatie Activitylog is installed
        if (class_exists(\Spatie\Activitylog\ActivityLogger::class)) {
            /** @phpstan-ignore-next-line */
            \Spatie\Activitylog\ActivityLogger::macro('logWithCustomProps', function () {
                $user = Auth::user();
                if (! $user) {
                    return $this;
                }

                if ($user->accessedSession) {
                    $this->withProperty('accessed_by', $user->accessedSession->id);
                }

                return $this;
            });
        }

        // Register LogViewer auth if Opcodes LogViewer is installed
        if (class_exists(\Opcodes\LogViewer\Facades\LogViewer::class)) {
            /** @phpstan-ignore-next-line */
            \Opcodes\LogViewer\Facades\LogViewer::auth(function ($request) {
                $allowedEmails = [
                    'a.altariqi@mu.edu.sa',
                    'm.alshenaawy@mu.edu.sa',
                ];
                return in_array($request->user()?->email, $allowedEmails);
            });
        }

        Schema::defaultStringLength(191);
    }
}
