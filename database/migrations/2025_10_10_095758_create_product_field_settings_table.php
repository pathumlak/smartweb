<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('product_field_settings', function (Blueprint $table) {
            $table->id();
            $table->string('field_name')->unique();
            $table->boolean('is_visible')->default(true);
            $table->integer('order')->default(0);
            $table->timestamps();
        });

        // Insert default field settings
        DB::table('product_field_settings')->insert([
            ['field_name' => 'name', 'is_visible' => true, 'order' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['field_name' => 'selling_price', 'is_visible' => true, 'order' => 2, 'created_at' => now(), 'updated_at' => now()],
            ['field_name' => 'cost_price', 'is_visible' => true, 'order' => 3, 'created_at' => now(), 'updated_at' => now()],
            ['field_name' => 'description', 'is_visible' => true, 'order' => 4, 'created_at' => now(), 'updated_at' => now()],
            ['field_name' => 'image', 'is_visible' => true, 'order' => 5, 'created_at' => now(), 'updated_at' => now()],
            ['field_name' => 'qty', 'is_visible' => true, 'order' => 6, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_field_settings');
    }
};
