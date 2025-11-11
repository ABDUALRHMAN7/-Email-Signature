<?php

namespace App\Models;

use App\Models\Traits\HasRoles;
use App\Models\Traits\ModelHelperTrait;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\HasApiTokens;
use Modules\Department\Models\Department;
use Modules\Department\Models\UserDepartment;
use NotificationChannels\WebPush\HasPushSubscriptions;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasPushSubscriptions, HasRoles, ModelHelperTrait, Notifiable;
    // use LogsActivity;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name_ar',
        'name_en',
        'email',
        'language',
        'password',
        'national_id',
        'employee_id',
        'student_id',
        'department_id',
    ];

    protected $appends = [
        'name',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    public function getAllPermissions(): \Illuminate\Support\Collection
    {
        // Step 1: Get role IDs linked to this user
        $query = DB::table('model_has_roles')
            ->where('model_id', $this->id)
            ->where('model_type', self::class);

        // Only filter by department_id if the column exists
        if (Schema::hasColumn('model_has_roles', 'department_id')) {
            $query->whereNull('department_id');
        }

        $roleIds = $query->pluck('role_id');

        // Step 2: Get permission IDs for those roles
        $permissionIds = DB::table('role_has_permissions')
            ->whereIn('role_id', $roleIds)
            ->pluck('permission_id');

        // Step 3: Return permission models
        return Permission::whereIn('id', $permissionIds)->get();
    }

    public function getPermissionArray(): array
    {
        // Step 1: Start with global Spatie permissions
        $permissions = $this->getAllPermissions();

        // Step 2: Add department-based permissions if a department is selected
        if ($this->selected_department instanceof Department) {
            // Get roles for the selected department
            $departmentRoles = $this->getRolesInDepartment($this->selected_department->id);

            // Merge all permissions from those roles
            $deptPermissions = $departmentRoles
                ->flatMap(fn ($role) => $role->permissions)
                ->unique('id');

            // Merge with global permissions
            $permissions = $permissions->merge($deptPermissions)->unique('id');
        }

        // Step 3: Return mapped key array (e.g. ['users.create' => true, ...])
        return $permissions
            ->mapWithKeys(fn ($permission) => [$permission->name => true])
            ->toArray();
    }

    public function Departments()
    {
        return $this->belongsToMany(Department::class, 'user_departments')
            ->using(UserDepartment::class)
            ->withPivot('selected')
            ->withTimestamps();
    }

    public function selectedDepartment()
    {
        return $this->Departments()->wherePivot('selected', true);
    }

    public function getSelectedDepartmentAttribute()
    {
        return $this->Departments()->wherePivot('selected', true)->first();
    }

    public function getNameAttribute()
    {
        return App::getLocale() === 'en' ? $this->name_en : $this->name_ar;
    }

    public function Department()
    {
        return $this->belongsTo(Department::class, 'department_id');
    }

    public function adminAccess()
    {
        return $this->hasOne(AccessUser::class, 'access_by')->whereNull('to');
    }

    public function accessed()
    {
        return $this->belongsToMany(User::class, 'access_users', 'access_to', 'access_by')
            ->wherePivotNull('to')->withPivot('to', 'id')->withTimestamps();
    }

    protected function accessedSession(): Attribute
    {
        return Attribute::make(
            get: function () {
                $accessed = $this->accessed;
                if (! $accessed->count()) {
                    return false;
                }

                $accessBy = json_decode(session('accessed') ?? '[]')->by ?? null;

                return $accessed->where('id', $accessBy)->first();
            }
        );
    }

    public function getCreatedAtAttribute($value)
    {
        return Carbon::parse($value)
            ->locale(App::getLocale())
            ->translatedFormat('d F Y h:i A');
    }

    public function getUpdatedAtAttribute($value)
    {
        return Carbon::parse($value)
            ->locale(App::getLocale())
            ->translatedFormat('d F Y h:i A');
    }

    public function getAllRoles(): Collection
    {
        /** @var Collection $rolesViaDepartments */
        $rolesViaDepartments = $this->getRolesViaDepartments();

        if (! ($this->selected_department instanceof Department)) {
            return $rolesViaDepartments;
        }

        $roles = $this->roles->where('pivot.department_user_id', $this->selected_department->pivot->id);

        if (method_exists($this, 'roles')) {
            $roles = $roles->merge($rolesViaDepartments);
        }

        return $roles->sort()->values();
    }

    public function roles(): BelongsToMany
    {
        $relationship = $this->morphToMany(
            config('permission.models.role'),
            'model',
            config('permission.table_names.model_has_roles'),
            config('permission.column_names.model_morph_key'),
            app(\Spatie\Permission\PermissionRegistrar::class)->pivotRole
        );

        // Only include department_id in pivot if column exists
        if (Schema::hasColumn('model_has_roles', 'department_id')) {
            $relationship->withPivot('department_id');
        }

        return $relationship;
    }

    public function hasDirectRole($role): bool
    {
        $role = $this->filterRole($role);
        $roles = $this->roles->where('pivot.department_user_id', $this->selected_department?->pivot->id);

        return $roles->contains($role->getKeyName(), $role->getKey());
    }

    /**
     * Example helper method to simulate getting roles from all departments
     */
    protected function getRolesViaDepartments(): Collection
    {
        return $this->roles; // customize as needed
    }

    /**
     * Example role filter helper (similar to filterPermission)
     */
    protected function filterRole($role)
    {
        if (is_string($role)) {
            return Role::where('name', operator: $role)->firstOrFail();
        }

        return $role;
    }

    public function rolesByDepartment()
    {
        $relationship = $this->belongsToMany(
            \Spatie\Permission\Models\Role::class,
            'model_has_roles',
            'model_id',
            'role_id'
        )
            ->where('model_type', self::class);

        // Only include department_id in pivot if column exists
        if (Schema::hasColumn('model_has_roles', 'department_id')) {
            $relationship->withPivot('department_id');
        }

        return $relationship;
    }

    public function getRolesInDepartment($departmentId)
    {
        $query = $this->rolesByDepartment();

        // Only filter by department_id if column exists
        if (Schema::hasColumn('model_has_roles', 'department_id')) {
            $query->wherePivot('department_id', $departmentId);
        }

        return $query->get();
    }

    public function userDepartments(): HasMany
    {
        return $this->hasMany(UserDepartment::class, 'user_id');
    }

    public function signatures(): HasMany
    {
        return $this->hasMany(Signature::class);
    }
}
