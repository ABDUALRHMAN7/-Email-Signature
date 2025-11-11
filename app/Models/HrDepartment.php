<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class HrDepartment extends Model
{
    protected $connection = 'oracle';
    protected $table = 'hr_departments';

    const TYPES = [
         1 => 'deanship',
         2 => 'collage',
         3 => 'department',
         10 => 'agency'
    ];
    public function directManager()
    {
        return $this->belongsTo(HrEmployee::class, 'direct_manager_m_id');
    }

    public function getAllChildren($deptCode = null)
    {
        $deptCode = $deptCode ?? $this->id;
        $getChildrenForParent = self::select('id')->where('parent_id', $deptCode)->pluck('id')->toArray();
        $totalChildrenIds = [$deptCode];

        foreach ($getChildrenForParent as $key) {
            $keyChildren = self::getAllChildren($key);

            if ($keyChildren) {
                $totalChildrenIds = array_merge($totalChildrenIds, $keyChildren);
            }
        }
        return $totalChildrenIds;
    }
}
