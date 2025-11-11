<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class MuUser extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $connection = 'oracle';
    protected $primaryKey = 'user_id';
    protected $appends = ['searched'];
    protected $table = 'mu_users';
    protected $casts = ['is_super_admin' => 'boolean'];

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_idno',
        'user_name',
        'user_password',
        'email',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'user_password',
        'remember_token',
    ];

    /**
     * Get the name of the unique identifier for the user.
     *
     * @return string
     */
    public function getAuthIdentifierName()
    {
        return 'user_id';
    }

    /**
     * Get the password for authentication.
     *
     * @return string
     */
    public function getAuthPassword()
    {
        return $this->user_password;
    }

    /**
     * Find user by credentials for authentication.
     *
     * @param string $identifier
     * @return \App\Models\MuUser|null
     */
    public static function findForAuthentication($identifier)
    {
        return static::where('user_idno', $identifier)
            ->orWhere('user_name', $identifier)
            ->orWhere('email', $identifier)
            ->first();
    }

    protected function searched(): Attribute
    {
        return Attribute::make(
            get: fn () => "{$this->user_idno} {$this->user_name}"
        );
    }

    public function employee()
    {
        return HrEmployee::where('national_id', $this->user_idno)
                       ->first();
    }

    public function employeeObject() {
      return $this->belongsTo(HrEmployee::class, 'user_idno', 'national_id')->where('national_id', $this->user_idno);
    }
}
