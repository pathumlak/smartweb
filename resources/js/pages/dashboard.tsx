import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product, type ProductFieldSetting, type CustomProductField } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Package, ShoppingCart, Plus, Minus, X, Tag, Box, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/hooks/use-cart';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Shop',
        href: '/dashboard',
    },
];

interface DashboardProps {
    products: Product[];
    fieldSettings: ProductFieldSetting[];
    customFields: CustomProductField[];
}

export default function Dashboard({ products, fieldSettings, customFields }: DashboardProps) {
    const [showCart, setShowCart] = useState(false);
    const [quantities, setQuantities] = useState<Record<number, number>>({});
    const { items, addToCart, removeFromCart, updateQuantity, clearCart, getTotalItems, getTotalPrice } = useCart();

    // Helper function to check if a field is visible
    const isFieldVisible = (fieldName: string) => {
        return fieldSettings.some(f => f.field_name === fieldName && f.is_visible);
    };

    // Helper function to check if a custom field is visible
    const isCustomFieldVisible = (fieldId: number) => {
        return customFields.some(f => f.id === fieldId && f.is_visible);
    };

    const handleAddToCart = (product: Product) => {
        const quantity = quantities[product.id] || 1;
        addToCart(product, quantity);
        setQuantities({ ...quantities, [product.id]: 1 });
    };

    const handleQuantityChange = (productId: number, value: string) => {
        const num = parseInt(value) || 1;
        setQuantities({ ...quantities, [productId]: Math.max(1, num) });
    };

    const handleCheckout = () => {
        if (items.length === 0) return;

        router.post('/checkout', {
            items: items,
        }, {
            onSuccess: () => {
                clearCart();
            },
            onError: (errors) => {
                console.error('Checkout failed:', errors);
            },
        });
    };

    const totalProducts = products.length;
    const lowStockCount = products.filter((p) => p.qty < 10).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Shop" />
            <div className="flex h-full flex-1 flex-col gap-8 overflow-x-auto p-6">
                {/* Hero Header */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white shadow-2xl">
                    <div className="relative z-10">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <h1 className="text-4xl font-bold tracking-tight">Welcome to Our Store</h1>
                                <p className="text-lg text-blue-100">Discover amazing products at great prices</p>
                            </div>
                            <Button
                                onClick={() => setShowCart(true)}
                                size="lg"
                                variant="secondary"
                                className="relative shadow-lg hover:shadow-xl transition-all"
                            >
                                <ShoppingCart className="size-5 mr-2" />
                                Cart
                                {getTotalItems() > 0 && (
                                    <Badge className="absolute -top-2 -right-2 size-6 flex items-center justify-center rounded-full bg-red-500 text-xs text-white p-0">
                                        {getTotalItems()}
                                    </Badge>
                                )}
                            </Button>
                        </div>
                        <div className="mt-6 flex gap-6">
                            <div className="flex items-center gap-2">
                                <Box className="size-5" />
                                <span className="text-sm">{totalProducts} Products Available</span>
                            </div>
                            {lowStockCount > 0 && (
                                <div className="flex items-center gap-2">
                                    <TrendingUp className="size-5" />
                                    <span className="text-sm">{lowStockCount} Hot Deals</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="absolute -right-20 -top-20 size-64 rounded-full bg-white/10"></div>
                    <div className="absolute -left-20 -bottom-20 size-64 rounded-full bg-white/10"></div>
                </div>

                {/* Products Grid */}
                {products.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-16">
                            <Package className="size-20 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Products Available</h3>
                            <p className="text-muted-foreground">Check back soon for new arrivals!</p>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold">Featured Products</h2>
                                <p className="text-muted-foreground">Browse our collection</p>
                            </div>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {products.map((product) => (
                                <Card key={product.id} className="group relative flex flex-col overflow-hidden transition-all hover:shadow-2xl border-2 hover:border-primary/50">
                                    {isFieldVisible('image') && (
                                        <div className="relative p-0">
                                            <div className="aspect-square overflow-hidden bg-secondary/30">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.name}
                                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                    />
                                                ) : (
                                                    <div className="flex size-full items-center justify-center">
                                                        <Package className="size-24 text-muted-foreground/30" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Price Badge */}
                                            {isFieldVisible('selling_price') && (
                                                <div className="absolute top-4 right-4 rounded-xl bg-gradient-to-br from-green-500 to-green-600 px-4 py-2 text-lg font-bold text-white shadow-lg backdrop-blur">
                                                    ${product.selling_price}
                                                </div>
                                            )}

                                            {/* Low Stock Badge */}
                                            {isFieldVisible('qty') && product.qty < 10 && product.qty > 0 && (
                                                <div className="absolute top-4 left-4 rounded-lg bg-red-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
                                                    Only {product.qty} left!
                                                </div>
                                            )}

                                            {/* Out of Stock Badge */}
                                            {product.qty === 0 && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                                                    <span className="rounded-lg bg-red-600 px-6 py-3 text-lg font-bold text-white shadow-2xl">
                                                        OUT OF STOCK
                                                    </span>
                                                </div>
                                            )}

                                            {/* Hover Details Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
                                                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                                                    {isFieldVisible('name') && (
                                                        <h3 className="mb-2 text-xl font-bold line-clamp-2">
                                                            {product.name}
                                                        </h3>
                                                    )}
                                                    {isFieldVisible('description') && product.description && (
                                                        <p className="mb-3 text-sm text-gray-200 line-clamp-2">
                                                            {product.description}
                                                        </p>
                                                    )}
                                                    <div className="space-y-2 text-sm">
                                                        {isFieldVisible('cost_price') && (
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-gray-300">Cost Price:</span>
                                                                <span className="font-semibold">${product.cost_price}</span>
                                                            </div>
                                                        )}
                                                        {isFieldVisible('qty') && (
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-gray-300">In Stock:</span>
                                                                <span className={`font-semibold ${product.qty < 10 ? 'text-red-400' : 'text-green-400'}`}>
                                                                    {product.qty} units
                                                                </span>
                                                            </div>
                                                        )}
                                                        {/* Display visible custom fields */}
                                                        {customFields.filter(f => f.is_visible).map((field) => (
                                                            <div key={field.id} className="flex items-center justify-between">
                                                                <span className="text-gray-300">{field.field_label}:</span>
                                                                <span className="font-semibold truncate ml-2">
                                                                    {field.field_type === 'checkbox' ? (
                                                                        product[field.db_column_name] === 1 || product[field.db_column_name] === true ? 'Yes' : 'No'
                                                                    ) : field.field_type === 'date' && product[field.db_column_name] ? (
                                                                        new Date(product[field.db_column_name]).toLocaleDateString()
                                                                    ) : (
                                                                        product[field.db_column_name] || '-'
                                                                    )}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Add to Cart Footer */}
                                    <CardFooter className="relative z-10 p-4 flex gap-3 bg-gradient-to-b from-background to-secondary/20">
                                        <Input
                                            type="number"
                                            min="1"
                                            max={product.qty}
                                            value={quantities[product.id] || 1}
                                            onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                            className="w-20 text-center font-semibold"
                                            disabled={product.qty === 0}
                                        />
                                        <Button
                                            onClick={() => handleAddToCart(product)}
                                            disabled={product.qty === 0}
                                            className="flex-1 font-semibold shadow-md hover:shadow-lg transition-all"
                                            size="lg"
                                        >
                                            <ShoppingCart className="size-4 mr-2" />
                                            Add to Cart
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Shopping Cart Dialog */}
            <Dialog open={showCart} onOpenChange={setShowCart}>
                <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
                    <DialogHeader className="border-b pb-4">
                        <DialogTitle className="flex items-center gap-3 text-2xl">
                            <div className="rounded-full bg-primary/10 p-2">
                                <ShoppingCart className="size-6 text-primary" />
                            </div>
                            Your Shopping Cart
                        </DialogTitle>
                        <DialogDescription className="text-base">
                            {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} • ${getTotalPrice().toFixed(2)} total
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto py-4">
                        {items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <div className="rounded-full bg-secondary/50 p-8 mb-4">
                                    <ShoppingCart className="size-16 text-muted-foreground" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
                                <p className="text-muted-foreground mb-6">Start adding some amazing products!</p>
                                <Button onClick={() => setShowCart(false)} size="lg">
                                    Continue Shopping
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {items.map((item) => (
                                    <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                                        <div className="flex gap-4 p-4">
                                            {isFieldVisible('image') && (
                                                <div className="size-24 flex-shrink-0 overflow-hidden rounded-lg bg-secondary">
                                                    {item.image_url ? (
                                                        <img
                                                            src={item.image_url}
                                                            alt={item.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center">
                                                            <Package className="size-10 text-muted-foreground" />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            <div className="flex flex-1 flex-col justify-between">
                                                <div>
                                                    {isFieldVisible('name') && (
                                                        <h4 className="font-bold text-lg mb-1">{item.name}</h4>
                                                    )}
                                                    {isFieldVisible('selling_price') && (
                                                        <p className="text-green-600 font-semibold">
                                                            ${item.selling_price} <span className="text-muted-foreground text-sm">each</span>
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 mt-3">
                                                    <div className="flex items-center gap-2 rounded-lg border p-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => updateQuantity(item.id, item.cartQuantity - 1)}
                                                        >
                                                            <Minus className="size-4" />
                                                        </Button>
                                                        <span className="w-12 text-center font-bold">
                                                            {item.cartQuantity}
                                                        </span>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => updateQuantity(item.id, item.cartQuantity + 1)}
                                                            disabled={item.cartQuantity >= item.qty}
                                                        >
                                                            <Plus className="size-4" />
                                                        </Button>
                                                    </div>
                                                    <span className="text-sm text-muted-foreground">
                                                        ({item.qty} available)
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end justify-between">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-destructive hover:text-destructive"
                                                    onClick={() => removeFromCart(item.id)}
                                                >
                                                    <X className="size-5" />
                                                </Button>
                                                <div className="text-right">
                                                    <p className="text-sm text-muted-foreground">Subtotal</p>
                                                    <p className="text-2xl font-bold text-primary">
                                                        ${(item.selling_price * item.cartQuantity).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>

                    {items.length > 0 && (
                        <>
                            <div className="border-t pt-4 space-y-3">
                                <div className="flex justify-between text-lg">
                                    <span className="text-muted-foreground">Subtotal:</span>
                                    <span className="font-semibold">${getTotalPrice().toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-2xl font-bold">
                                    <span>Total:</span>
                                    <span className="text-green-600">${getTotalPrice().toFixed(2)}</span>
                                </div>
                            </div>

                            <DialogFooter className="flex-col sm:flex-row gap-3 pt-4 border-t">
                                <Button
                                    variant="outline"
                                    onClick={clearCart}
                                    className="sm:mr-auto"
                                >
                                    <X className="size-4 mr-2" />
                                    Clear Cart
                                </Button>
                                <Button onClick={() => setShowCart(false)} variant="outline" size="lg">
                                    Continue Shopping
                                </Button>
                                <Button onClick={handleCheckout} size="lg" className="bg-gradient-to-r from-green-600 to-green-500">
                                    <ShoppingCart className="size-4 mr-2" />
                                    Checkout • ${getTotalPrice().toFixed(2)}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
