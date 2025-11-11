<?php

namespace App\Actions\Auth;

use App\Models\HrEmployee;
use App\Models\MuStudent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Throwable;

class SynchronizeExternalUser
{
    /**
     * Ensure the identifier is synced to a local user if it exists in external sources.
     */
    public static function handle(string $identifier, string $password): ?User
    {
        $identifier = trim($identifier);

        if ($identifier === '') {
            return null;
        }

        $user = static::findLocalUser($identifier);

        if ($user instanceof User) {
            return $user;
        }

        if ($employee = static::findEmployee($identifier)) {
            return static::syncEmployee($employee, $password);
        }

        if ($student = static::findStudent($identifier)) {
            return static::syncStudent($student, $password);
        }

        return null;
    }

    protected static function findLocalUser(string $identifier): ?User
    {
        return User::query()
            ->when(static::looksLikeEmail($identifier), function (Builder $query) use ($identifier) {
                $query->whereRaw('LOWER(email) = ?', [Str::lower($identifier)]);
            }, function (Builder $query) use ($identifier) {
                $query->where(function (Builder $inner) use ($identifier) {
                    $inner->where('employee_id', $identifier)
                        ->orWhere('student_id', $identifier)
                        ->orWhere('national_id', $identifier)
                        ->orWhereRaw('LOWER(email) = ?', [Str::lower($identifier)]);
                });
            })
            ->first();
    }

    protected static function findEmployee(string $identifier): ?HrEmployee
    {
        if (static::looksLikeEmail($identifier)) {
            return static::firstEmployeeBy(['email', 'email_address', 'work_email'], $identifier, lower: true);
        }

        return static::firstEmployeeBy(['employee_id', 'national_id'], $identifier);
    }

    protected static function findStudent(string $identifier): ?MuStudent
    {
        if (static::looksLikeEmail($identifier)) {
            return static::firstStudentBy(['email', 'email_address', 'student_email'], $identifier, lower: true);
        }

        return static::firstStudentBy(['student_id', 'national_id'], $identifier);
    }

    protected static function firstEmployeeBy(array $columns, string $value, bool $lower = false): ?HrEmployee
    {
        /** @var HrEmployee|null $employee */
        $employee = static::firstModelBy(HrEmployee::query(), $columns, $value, $lower);

        return $employee;
    }

    protected static function firstStudentBy(array $columns, string $value, bool $lower = false): ?MuStudent
    {
        /** @var MuStudent|null $student */
        $student = static::firstModelBy(MuStudent::query(), $columns, $value, $lower);

        return $student;
    }

    protected static function firstModelBy(Builder $query, array $columns, string $value, bool $lower = false): ?Model
    {
        foreach ($columns as $column) {
            if ($record = static::firstByColumn(clone $query, $column, $value, $lower)) {
                return $record;
            }
        }

        return null;
    }

    protected static function firstByColumn(Builder $query, string $column, string $value, bool $lower = false): ?Model
    {
        try {
            if ($lower) {
                $wrapped = static::wrapColumn($query, $column);
                $query->whereRaw("LOWER({$wrapped}) = ?", [Str::lower($value)]);
            } else {
                $query->where($column, $value);
            }

            return $query->first();
        } catch (Throwable) {
            return null;
        }
    }

    protected static function syncEmployee(HrEmployee $employee, string $password): User
    {
        $email = static::coalesceAttributes($employee, ['email', 'email_address', 'work_email'])
            ?? static::fallbackEmail((string) static::attributeValue($employee, 'employee_id'), 'employee');

        $employeeId = static::attributeValue($employee, 'employee_id');
        $nationalId = static::attributeValue($employee, 'national_id');

        $user = User::query()
            ->where('employee_id', $employeeId)
            ->orWhereRaw('LOWER(email) = ?', [Str::lower($email)])
            ->first();

        $creating = ! $user;
        $user ??= new User;

        $user->forceFill([
            'employee_id' => $employeeId,
            'national_id' => $nationalId ? (string) $nationalId : null,
            'name_en' => static::coalesceAttributes($employee, ['name_en', 'employee_name', 'name', 'english_name'], 'Employee'),
            'name_ar' => static::coalesceAttributes($employee, ['name_ar', 'employee_name_ar', 'arabic_name'], 'موظف'),
            'email' => $email,
        ]);

        if ($creating && $password !== '') {
            $user->password = Hash::make($password);
        }

        $user->save();

        return $user;
    }

    protected static function syncStudent(MuStudent $student, string $password): User
    {
        $studentId = (string) static::attributeValue($student, 'student_id');
        $nationalId = static::attributeValue($student, 'national_id');

        $email = static::coalesceAttributes($student, ['email', 'email_address', 'student_email'])
            ?? static::fallbackEmail($studentId, 'student');

        $user = User::query()
            ->where('student_id', $studentId)
            ->orWhereRaw('LOWER(email) = ?', [Str::lower($email)])
            ->first();

        $creating = ! $user;
        $user ??= new User;

        $user->forceFill([
            'student_id' => $studentId,
            'national_id' => $nationalId ? (string) $nationalId : null,
            'name_en' => static::coalesceAttributes($student, ['FIRST_NAME', 'name_en', 'student_name', 'name', 'english_name'], 'Student'),
            'name_ar' => static::coalesceAttributes($student, ['FULL_NAME', 'name_ar', 'student_name_ar', 'arabic_name'], 'طالب'),
            'email' => $email,
        ]);

        if ($creating && $password !== '') {
            $user->password = Hash::make($password);
        }

        $user->save();

        return $user;
    }

    protected static function coalesceAttributes(Model $model, array $columns, ?string $default = null): ?string
    {
        foreach ($columns as $column) {
            $value = static::attributeValue($model, $column);

            if ($value !== null && $value !== '') {
                return is_string($value) ? trim($value) : (string) $value;
            }
        }

        return $default;
    }

    protected static function attributeValue(Model $model, string $column): mixed
    {
        $attributes = $model->getAttributes();

        if (array_key_exists($column, $attributes)) {
            return $attributes[$column];
        }

        $lowered = array_change_key_case($attributes, CASE_LOWER);

        return $lowered[strtolower($column)] ?? null;
    }

    protected static function fallbackEmail(string $identifier, string $type): string
    {
        return sprintf('%s@%s.local', $identifier, $type);
    }

    protected static function looksLikeEmail(string $value): bool
    {
        return filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
    }

    protected static function wrapColumn(Builder $query, string $column): string
    {
        return $query->getConnection()->getQueryGrammar()->wrap($column);
    }
}
