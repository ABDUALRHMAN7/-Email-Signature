<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrEmployee extends Model
{
    protected $connection = 'oracle';
    protected $primaryKey = 'employee_id';
    protected $table = 'ERP.INT_GET_ALL_EMPLOYEE_INFO'; 

    public function parent()
    {
        return $this->belongsTo(HrDepartment::class, 'parent_id');
    }

    public function parentDepartment()
    {
        return $this->belongsTo(HrDepartment::class, 'real_dept_code')->withDefault();
    }

    public function directDepartment()
    {
        return $this->belongsTo(HrDepartment::class, 'dept_code')->withDefault();
    }
}
