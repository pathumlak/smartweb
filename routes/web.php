<?php

use App\Http\Controllers\Admin\CustomFieldController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ReturnController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\CheckoutController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        // Redirect admins to admin dashboard
        if (auth()->user()->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        // Get products and visible field settings for regular users
        $products = \App\Models\Product::latest()->get();
        $fieldSettings = \App\Models\ProductFieldSetting::where('is_visible', true)
            ->orderBy('order')
            ->get();
        $customFields = \App\Models\CustomProductField::where('is_visible', true)
            ->orderBy('order')
            ->get();

        return Inertia::render('dashboard', [
            'products' => $products,
            'fieldSettings' => $fieldSettings,
            'customFields' => $customFields,
        ]);
    })->name('dashboard');

    // Checkout route
    Route::post('/checkout', [CheckoutController::class, 'process'])->name('checkout.process');
});

// Admin routes
Route::middleware(['auth', 'verified', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [UserController::class, 'index'])->name('admin.dashboard');
    Route::put('/users/{user}/role', [UserController::class, 'updateRole'])->name('admin.users.update-role');

    // Product management
    Route::resource('products', ProductController::class)->names([
        'index' => 'admin.products.index',
        'create' => 'admin.products.create',
        'store' => 'admin.products.store',
        'edit' => 'admin.products.edit',
        'update' => 'admin.products.update',
        'destroy' => 'admin.products.destroy',
    ]);
    Route::post('/products/field-settings', [ProductController::class, 'updateFieldSettings'])->name('admin.products.field-settings');

    // Custom fields management
    Route::resource('custom-fields', CustomFieldController::class)->only(['index', 'store', 'update', 'destroy'])->names([
        'index' => 'admin.custom-fields.index',
        'store' => 'admin.custom-fields.store',
        'update' => 'admin.custom-fields.update',
        'destroy' => 'admin.custom-fields.destroy',
    ]);
    Route::post('/custom-fields/update-order', [CustomFieldController::class, 'updateOrder'])->name('admin.custom-fields.update-order');

    // Orders management
    Route::get('/orders', [OrderController::class, 'index'])->name('admin.orders.index');
    Route::get('/orders/{order}', [OrderController::class, 'show'])->name('admin.orders.show');

    // Returns & Exchanges management
    Route::get('/returns', [ReturnController::class, 'index'])->name('admin.returns.index');
    Route::get('/returns/create', [ReturnController::class, 'create'])->name('admin.returns.create');
    Route::post('/returns/search', [ReturnController::class, 'searchOrder'])->name('admin.returns.search');
    Route::post('/returns', [ReturnController::class, 'store'])->name('admin.returns.store');
    Route::post('/returns/{return}/exchange', [ReturnController::class, 'exchange'])->name('admin.returns.exchange');
    Route::get('/returns/products', [ReturnController::class, 'getProducts'])->name('admin.returns.products');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
