<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Signature;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SignatureAdminController extends Controller
{
    /**
     * Check if the user is a superadmin.
     */
    private function ensureSuperadmin(): void
    {
        if (! Auth::user()?->hasRole('superadmin')) {
            abort(403, 'Unauthorized access');
        }
    }

    public function index(Request $request)
    {
        $this->ensureSuperadmin();

        $query = Signature::with('user:id,name_ar,name_en,email');

        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('department', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name_ar', 'like', "%{$search}%")
                            ->orWhere('name_en', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $signatures = $query->latest()->paginate(15);

        return Inertia::render('Admin/Signatures/Index', [
            'signatures' => $signatures,
            'filters' => $request->only(['search']),
        ]);
    }

    public function show(Signature $signature)
    {
        $this->ensureSuperadmin();

        $signature->load('user:id,name_ar,name_en,email');

        return Inertia::render('Admin/Signatures/Show', [
            'signature' => $signature,
        ]);
    }

    public function destroy(Signature $signature)
    {
        $this->ensureSuperadmin();

        $signature->delete();

        return redirect()->route('admin.signatures.index')
            ->with('success', 'تم حذف التوقيع بنجاح');
    }
}
