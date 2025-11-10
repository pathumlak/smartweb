<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderReturn extends Model
{
    protected $fillable = [
        'order_id',
        'order_item_id',
        'reason',
        'admin_notes',
        'is_approved',
        'is_restocked',
        'exchanged_product_id',
        'exchanged_quantity',
    ];

    protected $casts = [
        'is_approved' => 'boolean',
        'is_restocked' => 'boolean',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function exchangedProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'exchanged_product_id');
    }
}
