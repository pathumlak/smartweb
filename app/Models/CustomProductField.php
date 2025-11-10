<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class CustomProductField extends Model
{
    protected $fillable = [
        'field_name',
        'field_label',
        'field_type',
        'field_options',
        'is_required',
        'is_visible',
        'order',
        'db_column_name',
    ];

    protected $casts = [
        'is_required' => 'boolean',
        'is_visible' => 'boolean',
        'order' => 'integer',
        'field_options' => 'array',
    ];

    /**
     * Get all visible custom fields ordered
     */
    public static function getVisibleFields()
    {
        return static::where('is_visible', true)
            ->orderBy('order')
            ->get();
    }

    /**
     * Add a column to the products table
     */
    public function addColumnToProductsTable(): bool
    {
        if (Schema::hasColumn('products', $this->db_column_name)) {
            return false; // Column already exists
        }

        $columnType = $this->getColumnType();

        Schema::table('products', function ($table) use ($columnType) {
            $column = $table->{$columnType}($this->db_column_name);

            if (!$this->is_required) {
                $column->nullable();
            }

            if ($this->field_type === 'checkbox') {
                $column->default(false);
            }
        });

        return true;
    }

    /**
     * Remove column from products table
     */
    public function removeColumnFromProductsTable(): bool
    {
        if (!Schema::hasColumn('products', $this->db_column_name)) {
            return false;
        }

        Schema::table('products', function ($table) {
            $table->dropColumn($this->db_column_name);
        });

        return true;
    }

    /**
     * Get the appropriate column type for the field
     */
    private function getColumnType(): string
    {
        return match ($this->field_type) {
            'text' => 'string',
            'number' => 'decimal',
            'textarea' => 'text',
            'date' => 'date',
            'checkbox' => 'boolean',
            'select' => 'string',
            default => 'string',
        };
    }

    /**
     * Get validation rules for this field
     */
    public function getValidationRules(): string
    {
        $rules = [];

        if ($this->is_required) {
            $rules[] = 'required';
        } else {
            $rules[] = 'nullable';
        }

        switch ($this->field_type) {
            case 'text':
            case 'select':
                $rules[] = 'string';
                $rules[] = 'max:255';
                break;
            case 'number':
                $rules[] = 'numeric';
                break;
            case 'textarea':
                $rules[] = 'string';
                break;
            case 'date':
                $rules[] = 'date';
                break;
            case 'checkbox':
                $rules[] = 'boolean';
                break;
        }

        return implode('|', $rules);
    }
}
