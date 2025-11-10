<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductFieldSetting extends Model
{
    protected $fillable = [
        'field_name',
        'is_visible',
        'order',
    ];

    protected $casts = [
        'is_visible' => 'boolean',
        'order' => 'integer',
    ];

    /**
     * Get visible fields ordered
     */
    public static function getVisibleFields(): array
    {
        return static::where('is_visible', true)
            ->orderBy('order')
            ->pluck('field_name')
            ->toArray();
    }
}
