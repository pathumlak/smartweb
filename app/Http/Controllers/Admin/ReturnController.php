<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderReturn;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReturnController extends Controller
{
    /**
     * Display a listing of all returns
     */
    public function index()
    {
        $returns = OrderReturn::with(['order.user', 'orderItem', 'exchangedProduct'])
            ->latest()
            ->get()
            ->map(function ($return) {
                return [
                    'id' => $return->id,
                    'order_number' => $return->order->order_number,
                    'customer_name' => $return->order->user->name,
                    'customer_email' => $return->order->user->email,
                    'product_name' => $return->orderItem->product_name,
                    'quantity' => $return->orderItem->quantity,
                    'reason' => $return->reason,
                    'admin_notes' => $return->admin_notes,
                    'is_approved' => $return->is_approved,
                    'is_restocked' => $return->is_restocked,
                    'exchanged_product' => $return->exchangedProduct ? [
                        'id' => $return->exchangedProduct->id,
                        'name' => $return->exchangedProduct->name,
                        'quantity' => $return->exchanged_quantity,
                    ] : null,
                    'created_at' => $return->created_at->format('Y-m-d H:i:s'),
                ];
            });

        return Inertia::render('admin/returns/index', [
            'returns' => $returns,
        ]);
    }

    /**
     * Show the form for creating a new return (search order)
     */
    public function create()
    {
        return Inertia::render('admin/returns/create');
    }

    /**
     * Search for an order by order number or ID
     */
    public function searchOrder(Request $request)
    {
        $request->validate([
            'search' => 'required|string',
        ]);

        $order = Order::with(['user', 'items.product', 'items.orderReturn'])
            ->where('order_number', $request->search)
            ->orWhere('id', $request->search)
            ->first();

        if (!$order) {
            return back()->with('error', 'Order not found');
        }

        return Inertia::render('admin/returns/create', [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'user' => [
                    'id' => $order->user->id,
                    'name' => $order->user->name,
                    'email' => $order->user->email,
                ],
                'total_amount' => $order->total_amount,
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
                            'created_at' => $return->created_at->format('Y-m-d H:i:s'),
                        ];
                    }

                    return [
                        'id' => $item->id,
                        'product_id' => $item->product_id,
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

    /**
     * Store a newly created return
     */
    public function store(Request $request)
    {
        $request->validate([
            'order_item_id' => 'required|exists:order_items,id',
            'reason' => 'required|string|max:255',
            'admin_notes' => 'nullable|string',
            'is_approved' => 'required|boolean',
        ]);

        DB::beginTransaction();

        try {
            $orderItem = OrderItem::with('product')->findOrFail($request->order_item_id);

            // Check if this order item already has a return
            $existingReturn = OrderReturn::where('order_item_id', $request->order_item_id)->first();
            if ($existingReturn) {
                DB::rollBack();
                return back()->with('error', 'This item has already been processed for return. Cannot process again.');
            }

            // Create the return record
            $return = OrderReturn::create([
                'order_id' => $orderItem->order_id,
                'order_item_id' => $request->order_item_id,
                'reason' => $request->reason,
                'admin_notes' => $request->admin_notes,
                'is_approved' => $request->is_approved,
                'is_restocked' => false,
            ]);

            // If approved, restock the item (only if product still exists and reason allows restock)
            if ($request->is_approved && $orderItem->product) {
                // Reasons that should NOT restock: 'expired', 'defective', 'damaged'
                $noRestockReasons = ['expired', 'defective', 'damaged'];
                $shouldRestock = !in_array(strtolower($request->reason), $noRestockReasons);

                if ($shouldRestock) {
                    $orderItem->product->increment('qty', $orderItem->quantity);
                    $return->update(['is_restocked' => true]);
                }
            }

            DB::commit();

            return redirect()->route('admin.returns.index')
                ->with('success', 'Return processed successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Failed to process return: ' . $e->getMessage());
        }
    }

    /**
     * Process an exchange for a returned item
     */
    public function exchange(Request $request, OrderReturn $return)
    {
        $request->validate([
            'exchanged_product_id' => 'required|exists:products,id',
            'exchanged_quantity' => 'required|integer|min:1',
        ]);

        DB::beginTransaction();

        try {
            // Check if return is approved
            if (!$return->is_approved) {
                return back()->with('error', 'Can only exchange approved returns');
            }

            // Check if already exchanged
            if ($return->exchanged_product_id) {
                return back()->with('error', 'This return has already been exchanged');
            }

            $newProduct = Product::findOrFail($request->exchanged_product_id);

            // Check if new product has enough stock
            if ($newProduct->qty < $request->exchanged_quantity) {
                return back()->with('error', 'Insufficient stock for exchange product');
            }

            // Reduce stock for the new product
            $newProduct->decrement('qty', $request->exchanged_quantity);

            // Update the return record with exchange info
            $return->update([
                'exchanged_product_id' => $request->exchanged_product_id,
                'exchanged_quantity' => $request->exchanged_quantity,
            ]);

            // Create a new order item for the exchange
            OrderItem::create([
                'order_id' => $return->order_id,
                'product_id' => $newProduct->id,
                'product_name' => $newProduct->name . ' (Exchange)',
                'price' => $newProduct->selling_price,
                'quantity' => $request->exchanged_quantity,
                'subtotal' => $newProduct->selling_price * $request->exchanged_quantity,
            ]);

            DB::commit();

            return redirect()->route('admin.returns.index')
                ->with('success', 'Exchange processed successfully');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Failed to process exchange: ' . $e->getMessage());
        }
    }

    /**
     * Get all products for exchange selection
     */
    public function getProducts()
    {
        $products = Product::where('qty', '>', 0)
            ->select('id', 'name', 'selling_price', 'qty')
            ->get();

        return response()->json($products);
    }
}
