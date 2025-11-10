import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { CheckCircle, Download, Home, Printer } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Shop',
        href: '/dashboard',
    },
    {
        title: 'Receipt',
        href: '/receipt',
    },
];

interface OrderItem {
    id: number;
    product_name: string;
    price: number;
    quantity: number;
    subtotal: number;
}

interface Order {
    id: number;
    order_number: string;
    total_amount: number;
    status: string;
    created_at: string;
    items: OrderItem[];
}

interface ReceiptProps {
    order: Order;
}

export default function Receipt({ order }: ReceiptProps) {
    const handlePrint = () => {
        window.print();
    };

    const handleContinueShopping = () => {
        router.visit('/dashboard');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Order Receipt" />
            <div className="flex h-full flex-1 flex-col items-center gap-6 overflow-x-auto p-6">
                {/* Success Message */}
                <div className="w-full max-w-3xl">
                    <Card className="border-green-500 bg-green-50 dark:bg-green-950">
                        <CardContent className="flex items-center gap-4 p-6">
                            <div className="rounded-full bg-green-500 p-3">
                                <CheckCircle className="size-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-green-900 dark:text-green-100">
                                    Order Placed Successfully!
                                </h2>
                                <p className="text-green-700 dark:text-green-300">
                                    Your order has been confirmed and is being processed.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Receipt */}
                <Card className="w-full max-w-3xl print:shadow-none" id="receipt">
                    <CardHeader className="border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white print:bg-none print:text-black">
                        <div className="space-y-2">
                            <h1 className="text-3xl font-bold">SmartWeb Store</h1>
                            <p className="text-sm">Order Receipt</p>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        {/* Order Details */}
                        <div className="grid grid-cols-2 gap-4 rounded-lg bg-secondary/30 p-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Order Number</p>
                                <p className="text-lg font-bold">{order.order_number}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Date</p>
                                <p className="text-lg font-bold">
                                    {new Date(order.created_at).toLocaleDateString()} at{' '}
                                    {new Date(order.created_at).toLocaleTimeString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Status</p>
                                <p className="text-lg font-bold capitalize text-green-600">
                                    {order.status}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Amount</p>
                                <p className="text-2xl font-bold text-primary">
                                    ${order.total_amount}
                                </p>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div>
                            <h3 className="mb-4 text-xl font-bold">Order Items</h3>
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full">
                                    <thead className="bg-secondary">
                                        <tr>
                                            <th className="p-3 text-left">Product</th>
                                            <th className="p-3 text-center">Price</th>
                                            <th className="p-3 text-center">Qty</th>
                                            <th className="p-3 text-right">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.items.map((item) => (
                                            <tr key={item.id} className="border-t">
                                                <td className="p-3 font-medium">
                                                    {item.product_name}
                                                </td>
                                                <td className="p-3 text-center">
                                                    ${item.price}
                                                </td>
                                                <td className="p-3 text-center">
                                                    {item.quantity}
                                                </td>
                                                <td className="p-3 text-right font-bold">
                                                    ${item.subtotal}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="border-t-2 bg-secondary">
                                        <tr>
                                            <td colSpan={3} className="p-3 text-right font-bold">
                                                Total:
                                            </td>
                                            <td className="p-3 text-right text-xl font-bold text-green-600">
                                                ${order.total_amount}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        {/* Thank You Message */}
                        <div className="rounded-lg border-2 border-dashed border-primary/50 bg-primary/5 p-6 text-center">
                            <h3 className="mb-2 text-xl font-bold">Thank You for Your Order!</h3>
                            <p className="text-muted-foreground">
                                We appreciate your business. Your order is being processed.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex w-full max-w-3xl gap-4 print:hidden">
                    <Button onClick={handlePrint} size="lg" variant="outline" className="flex-1">
                        <Printer className="size-5 mr-2" />
                        Print Receipt
                    </Button>
                    <Button onClick={handleContinueShopping} size="lg" className="flex-1">
                        <Home className="size-5 mr-2" />
                        Continue Shopping
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
