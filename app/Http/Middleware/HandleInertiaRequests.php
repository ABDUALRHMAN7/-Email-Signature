<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        // Get locale from session or use default (Arabic)
        $locale = $request->session()->get('locale', config('app.locale', 'ar'));

        // If locale is not set in session, set it to Arabic (default)
        if (! $request->session()->has('locale')) {
            $request->session()->put('locale', 'ar');
            $locale = 'ar';
        }

        app()->setLocale($locale);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user() ? $this->formatUser($request->user()) : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'locale' => $locale,
            'translations' => [
                'app' => trans('app'),
            ],
        ];
    }

    /**
     * Format user data for Inertia sharing.
     * Handles both User and MuUser models.
     *
     * @param mixed $user
     * @return array
     */
    protected function formatUser($user): array
    {
        // Check if user is MuUser model
        if ($user instanceof \App\Models\MuUser) {
            return [
                'id' => $user->user_id,
                'name_ar' => $user->user_name ?? '',
                'name_en' => $user->user_name ?? '',
                'email' => $user->email ?? '',
                'user_idno' => $user->user_idno ?? '',
                'user_name' => $user->user_name ?? '',
                'is_superadmin' => $user->is_super_admin ?? false,
                'type' => 'mu_user',
            ];
        }

        // Default User model
        return [
            'id' => $user->id,
            'name_ar' => $user->name_ar ?? '',
            'name_en' => $user->name_en ?? '',
            'email' => $user->email ?? '',
            'is_superadmin' => method_exists($user, 'hasRole') ? $user->hasRole('superadmin') : false,
            'type' => 'user',
        ];
    }
}
