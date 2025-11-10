<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('order_returns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('order_item_id')->constrained()->onDelete('cascade');
            $table->string('reason'); // e.g., 'expired', 'size issue', 'defective', etc.
            $table->text('admin_notes')->nullable();
            $table->boolean('is_approved')->default(false);
            $table->boolean('is_restocked')->default(false);
            $table->foreignId('exchanged_product_id')->nullable()->constrained('products')->onDelete('set null');
            $table->integer('exchanged_quantity')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_returns');
    }
};
