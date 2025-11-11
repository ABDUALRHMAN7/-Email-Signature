<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSignatureRequest;
use App\Http\Requests\UpdateSignatureRequest;
use App\Models\Signature;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SignatureController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Check if user is superadmin
        if ($user->hasRole('superadmin')) {
            return redirect()->route('admin.signatures.index');
        }

        // Get the user's signature (one signature per user)
        $signature = Signature::where('user_id', $user->id)->first();

        return Inertia::render('Signatures/Index', [
            'signature' => $signature,
        ]);
    }

    public function store(StoreSignatureRequest $request)
    {
        $this->authorize('create', Signature::class);

        $data = $request->validated();

        // Require authentication for storing signatures
        if (! Auth::check()) {
            return redirect()->route('login')->with('error', 'يجب تسجيل الدخول لحفظ التوقيع');
        }

        $userId = Auth::id();

        // Only save fields that exist in the database
        $dbFields = ['full_name', 'job_title', 'department', 'phone', 'email', 'website', 'signature_title', 'message'];
        $signatureData = array_intersect_key($data, array_flip($dbFields));

        // Update existing signature or create new one - one signature per user
        $signature = Signature::updateOrCreate(
            ['user_id' => $userId],
            $signatureData
        );

        $message = $signature->wasRecentlyCreated
            ? 'تم إنشاء التوقيع بنجاح'
            : 'تم تحديث التوقيع بنجاح';

        return redirect()->back()->with('success', $message);
    }

    public function update(UpdateSignatureRequest $request, Signature $signature)
    {
        $this->authorize('update', $signature);

        $data = $request->validated();

        // Only save fields that exist in the database
        $dbFields = ['full_name', 'job_title', 'department', 'phone', 'email', 'website', 'signature_title', 'message'];
        $signatureData = array_intersect_key($data, array_flip($dbFields));
        $signature->update($signatureData);

        return redirect()->route('signatures.index')->with('success', 'تم تحديث التوقيع بنجاح');
    }
}
