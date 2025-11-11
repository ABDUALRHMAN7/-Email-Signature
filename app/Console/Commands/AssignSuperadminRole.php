<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Spatie\Permission\Models\Role;

class AssignSuperadminRole extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'user:assign-superadmin {email : The email of the user to assign superadmin role}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Assign superadmin role to a user by email';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = $this->argument('email');

        $user = User::where('email', $email)->first();

        if (!$user) {
            $this->error("User with email '{$email}' not found.");
            return Command::FAILURE;
        }

        $superadminRole = Role::where('name', 'superadmin')->first();

        if (!$superadminRole) {
            $this->error('Superadmin role not found. Please run the RolePermissionSeeder first.');
            return Command::FAILURE;
        }

        $user->assignRole('superadmin');

        $this->info("Superadmin role assigned to user: {$user->email}");

        return Command::SUCCESS;
    }
}
