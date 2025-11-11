<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions
        $permissions = [
            'view all signatures',
            'view own signatures',
            'create signatures',
            'edit own signatures',
            'delete own signatures',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles
        $superadminRole = Role::firstOrCreate(['name' => 'superadmin']);
        $userRole = Role::firstOrCreate(['name' => 'user']);

        // Assign all permissions to superadmin
        $superadminRole->givePermissionTo([
            'view all signatures',
            'view own signatures',
            'create signatures',
            'edit own signatures',
            'delete own signatures',
        ]);

        // Assign permissions to regular user
        $userRole->givePermissionTo([
            'view own signatures',
            'create signatures',
            'edit own signatures',
            'delete own signatures',
        ]);
    }
}
