<?php

namespace App\Models\Traits;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

trait ModelHelperTrait
{
    public function initializeModelHelperTrait(): void
    {
        $this->append('name');
    }

    public function getNameAttribute()
    {
        $locale = Str::of(app()->getLocale())->lower();
        if(isset($this->attributes["name_{$locale}"]))
            return $this->attributes["name_{$locale}"];
    }

    /**
     * Get the array of columns
     * @return array
     */
    private function getTableColumns(): array
    {
        return $this->getConnection()->getSchemaBuilder()->getColumnListing($this->getTable());
    }

    /**
     * Exclude an array of elements from the result.
     * @param $query
     * @param $columns
     * @return mixed
     */
    public function scopeExclude($query, $columns): mixed
    {
        return $query->select(array_diff($this->getTableColumns(), (array) $columns));
    }

}
