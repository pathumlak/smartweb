<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomProductField;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class CustomFieldController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $customFields = CustomProductField::orderBy('order')->get();

        return Inertia::render('admin/custom-fields/index', [
            'customFields' => $customFields,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'field_label' => 'required|string|max:255',
            'field_type' => 'required|in:text,number,textarea,date,checkbox,select',
            'field_options' => 'nullable|array',
            'is_required' => 'boolean',
            'is_visible' => 'boolean',
        ]);

        // Generate field_name and db_column_name from label
        $fieldName = Str::slug($validated['field_label'], '_');
        $dbColumnName = 'custom_' . $fieldName;

        // Check if field already exists
        if (CustomProductField::where('field_name', $fieldName)->exists()) {
            return back()->withErrors([
                'field_label' => 'A field with this name already exists.'
            ]);
        }

        $customField = CustomProductField::create([
            ...$validated,
            'field_name' => $fieldName,
            'db_column_name' => $dbColumnName,
            'order' => CustomProductField::max('order') + 1,
        ]);

        // Add column to products table
        try {
            $customField->addColumnToProductsTable();
        } catch (\Exception $e) {
            $customField->delete();
            return back()->withErrors([
                'error' => 'Failed to add field to database: ' . $e->getMessage()
            ]);
        }

        return back()->with('success', 'Custom field added successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, CustomProductField $customField)
    {
        $validated = $request->validate([
            'field_label' => 'required|string|max:255',
            'field_options' => 'nullable|array',
            'is_required' => 'boolean',
            'is_visible' => 'boolean',
        ]);

        $customField->update($validated);

        return back()->with('success', 'Custom field updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(CustomProductField $customField)
    {
        try {
            // Remove column from products table
            $customField->removeColumnFromProductsTable();

            // Delete the custom field record
            $customField->delete();

            return back()->with('success', 'Custom field deleted successfully.');
        } catch (\Exception $e) {
            return back()->withErrors([
                'error' => 'Failed to delete field: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Update the order of fields
     */
    public function updateOrder(Request $request)
    {
        $validated = $request->validate([
            'fields' => 'required|array',
            'fields.*.id' => 'required|exists:custom_product_fields,id',
            'fields.*.order' => 'required|integer',
        ]);

        foreach ($validated['fields'] as $field) {
            CustomProductField::where('id', $field['id'])
                ->update(['order' => $field['order']]);
        }

        return back()->with('success', 'Field order updated successfully.');
    }
}
