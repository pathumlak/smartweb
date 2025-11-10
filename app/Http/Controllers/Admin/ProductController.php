<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomProductField;
use App\Models\Product;
use App\Models\ProductFieldSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $products = Product::latest()->get();
        $fieldSettings = ProductFieldSetting::orderBy('order')->get();
        $customFields = CustomProductField::orderBy('order')->get();

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'fieldSettings' => $fieldSettings,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $fieldSettings = ProductFieldSetting::where('is_visible', true)
            ->orderBy('order')
            ->get();

        $customFields = CustomProductField::where('is_visible', true)
            ->orderBy('order')
            ->get();

        return Inertia::render('admin/products/create', [
            'fieldSettings' => $fieldSettings,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $visibleFields = ProductFieldSetting::getVisibleFields();
        $customFields = CustomProductField::where('is_visible', true)->get();

        $rules = [];
        if (in_array('name', $visibleFields)) {
            $rules['name'] = 'required|string|max:255';
        }
        if (in_array('selling_price', $visibleFields)) {
            $rules['selling_price'] = 'required|numeric|min:0';
        }
        if (in_array('cost_price', $visibleFields)) {
            $rules['cost_price'] = 'required|numeric|min:0';
        }
        if (in_array('description', $visibleFields)) {
            $rules['description'] = 'nullable|string';
        }
        if (in_array('image', $visibleFields)) {
            $rules['image'] = 'nullable|image|max:2048';
        }
        if (in_array('qty', $visibleFields)) {
            $rules['qty'] = 'required|integer|min:0';
        }

        // Add validation rules for custom fields
        foreach ($customFields as $field) {
            $rules[$field->db_column_name] = $field->getValidationRules();
        }

        $validated = $request->validate($rules);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        Product::create($validated);

        return redirect()->route('admin.products.index')
            ->with('success', 'Product created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Product $product)
    {
        $fieldSettings = ProductFieldSetting::where('is_visible', true)
            ->orderBy('order')
            ->get();

        $customFields = CustomProductField::where('is_visible', true)
            ->orderBy('order')
            ->get();

        return Inertia::render('admin/products/edit', [
            'product' => $product,
            'fieldSettings' => $fieldSettings,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Product $product)
    {
        $visibleFields = ProductFieldSetting::getVisibleFields();
        $customFields = CustomProductField::where('is_visible', true)->get();

        $rules = [];
        if (in_array('name', $visibleFields)) {
            $rules['name'] = 'required|string|max:255';
        }
        if (in_array('selling_price', $visibleFields)) {
            $rules['selling_price'] = 'required|numeric|min:0';
        }
        if (in_array('cost_price', $visibleFields)) {
            $rules['cost_price'] = 'required|numeric|min:0';
        }
        if (in_array('description', $visibleFields)) {
            $rules['description'] = 'nullable|string';
        }
        if (in_array('image', $visibleFields)) {
            $rules['image'] = 'nullable|image|max:2048';
        }
        if (in_array('qty', $visibleFields)) {
            $rules['qty'] = 'required|integer|min:0';
        }

        // Add validation rules for custom fields
        foreach ($customFields as $field) {
            $rules[$field->db_column_name] = $field->getValidationRules();
        }

        $validated = $request->validate($rules);

        if ($request->hasFile('image')) {
            // Delete old image
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $validated['image'] = $request->file('image')->store('products', 'public');
        }

        $product->update($validated);

        return redirect()->route('admin.products.index')
            ->with('success', 'Product updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Product $product)
    {
        // Delete image if exists
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return back()->with('success', 'Product deleted successfully.');
    }

    /**
     * Update field visibility settings
     */
    public function updateFieldSettings(Request $request)
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.id' => 'required|exists:product_field_settings,id',
            'settings.*.is_visible' => 'required|boolean',
            'customFieldSettings' => 'sometimes|array',
            'customFieldSettings.*.id' => 'required|exists:custom_product_fields,id',
            'customFieldSettings.*.is_visible' => 'required|boolean',
        ]);

        foreach ($validated['settings'] as $setting) {
            ProductFieldSetting::where('id', $setting['id'])
                ->update(['is_visible' => $setting['is_visible']]);
        }

        if (isset($validated['customFieldSettings'])) {
            foreach ($validated['customFieldSettings'] as $setting) {
                CustomProductField::where('id', $setting['id'])
                    ->update(['is_visible' => $setting['is_visible']]);
            }
        }

        return back()->with('success', 'Field settings updated successfully.');
    }
}
