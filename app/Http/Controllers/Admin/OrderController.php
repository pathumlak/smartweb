<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with(['user', 'items.product'])
            ->latest()
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'user' => [
                        'id' => $order->user->id,
                        'name' => $order->user->name,
                        'email' => $order->user->email,
                    ],
                    'total_amount' => $order->total_amount,
                    'status' => $order->status,
                    'items_count' => $order->items->count(),
                    'created_at' => $order->created_at->format('Y-m-d H:i:s'),
                    'items' => $order->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'product_name' => $item->product_name,
                            'price' => $item->price,
                            'quantity' => $item->quantity,
                            'subtotal' => $item->subtotal,
                        ];
                    }),
                ];
            });

        // Calculate statistics
        $totalSales = $orders->sum('total_amount');
        $totalOrders = $orders->count();
        $todaySales = $orders->filter(function ($order) {
            return \Carbon\Carbon::parse($order['created_at'])->isToday();
        })->sum('total_amount');
        $todayOrders = $orders->filter(function ($order) {
            return \Carbon\Carbon::parse($order['created_at'])->isToday();
        })->count();

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'stats' => [
                'total_sales' => $totalSales,
                'total_orders' => $totalOrders,
                'today_sales' => $todaySales,
                'today_orders' => $todayOrders,
            ],
        ]);
    }

    public function show(Order $order)
    {
        $order->load(['user', 'items.product', 'items.orderReturn']);

        return Inertia::render('admin/orders/show', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'user' => [
                    'id' => $order->user->id,
                    'name' => $order->user->name,
                    'email' => $order->user->email,
                ],
                'total_amount' => $order->total_amount,
                'status' => $order->status,
                'created_at' => $order->created_at->format('Y-m-d H:i:s'),
                'items' => $order->items->map(function ($item) {
                    $hasReturn = $item->orderReturn()->exists();
                    $returnData = null;

                    if ($hasReturn) {
                        $return = $item->orderReturn;
                        $returnData = [
                            'id' => $return->id,
                            'reason' => $return->reason,
                            'is_approved' => $return->is_approved,
                            'is_restocked' => $return->is_restocked,
                            'admin_notes' => $return->admin_notes,
                            'created_at' => $return->created_at->format('Y-m-d H:i:s'),
                        ];
                    }

                    return [
                        'id' => $item->id,
                        'product_name' => $item->product_name,
                        'price' => $item->price,
                        'quantity' => $item->quantity,
                        'subtotal' => $item->subtotal,
                        'has_return' => $hasReturn,
                        'return' => $returnData,
                        'product' => $item->product ? [
                            'id' => $item->product->id,
                            'current_qty' => $item->product->qty,
                        ] : null,
                    ];
                }),
            ],
        ]);
    }
}
