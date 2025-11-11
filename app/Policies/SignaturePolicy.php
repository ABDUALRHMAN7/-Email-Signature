<?php

namespace App\Policies;

use App\Models\Signature;
use App\Models\User;

class SignaturePolicy
{
    /**
     * Determine if the user can view any signatures.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasRole('superadmin') || $user->can('view own signatures');
    }

    /**
     * Determine if the user can view the signature.
     */
    public function view(User $user, Signature $signature): bool
    {
        // Superadmin can view all signatures
        if ($user->hasRole('superadmin')) {
            return true;
        }

        // Regular users can only view their own signatures
        return $user->id === $signature->user_id;
    }

    /**
     * Determine if the user can create signatures.
     */
    public function create(User $user): bool
    {
        // Superadmin can always create signatures
        if ($user->hasRole('superadmin')) {
            return true;
        }

        // Any authenticated user can create their own signature
        return true;
    }

    /**
     * Determine if the user can update the signature.
     */
    public function update(User $user, Signature $signature): bool
    {
        // Superadmin can update all signatures
        if ($user->hasRole('superadmin')) {
            return true;
        }

        // Regular users can update their own signatures
        return $user->id === $signature->user_id;
    }

    /**
     * Determine if the user can delete the signature.
     */
    public function delete(User $user, Signature $signature): bool
    {
        // Superadmin can delete all signatures
        if ($user->hasRole('superadmin')) {
            return true;
        }

        // Regular users can only delete their own signatures
        return $user->id === $signature->user_id && $user->can('delete own signatures');
    }
}
