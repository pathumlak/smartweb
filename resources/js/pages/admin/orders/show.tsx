import { router } from "@inertiajs/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AppLayout from "@/layouts/app-layout";
import { ArrowLeft, Mail, Package, User } from "lucide-react";

interface Product {
  id: number;
  current_qty: number;
}

interface ReturnInfo {
  id: number;
  reason: string;
  is_approved: boolean;
  is_restocked: boolean;
  admin_notes: string | null;
  created_at: string;
}

interface OrderItem {
  id: number;
  product_name: string;
  price: number;
  quantity: number;
  subtotal: number;
  has_return: boolean;
  return: ReturnInfo | null;
  product: Product | null;
}

interface OrderUser {
  id: number;
  name: string;
  email: string;
}

interface Order {
  id: number;
  order_number: string;
  user: OrderUser;
  total_amount: number;
  status: "pending" | "completed" | "cancelled";
  created_at: string;
  items: OrderItem[];
}

interface Props {
  order: Order;
}

export default function OrderShow({ order }: Props) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handleBack = () => {
    router.visit("/admin/orders");
  };

  return (
    <AppLayout>
      <div className="space-y-6 p-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="mb-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Orders
            </Button>
            <h1 className="text-3xl font-bold">Order Details</h1>
            <p className="text-muted-foreground mt-2">
              Order #{order.order_number}
            </p>
          </div>
          <Badge className={getStatusColor(order.status)} variant="default">
            {order.status}
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{order.user.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{order.user.email}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Customer ID</p>
                <p className="font-medium">#{order.user.id}</p>
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Order Number</p>
                <p className="font-medium">{order.order_number}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Date</p>
                <p className="font-medium">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="font-medium">{order.items.length}</p>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(order.total_amount)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
            <CardDescription>
              Products purchased in this order
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm">
                    <th className="pb-3 pr-4 font-medium">Product</th>
                    <th className="pb-3 pr-4 font-medium">Price</th>
                    <th className="pb-3 pr-4 font-medium">Quantity</th>
                    <th className="pb-3 pr-4 font-medium">Subtotal</th>
                    <th className="pb-3 pr-4 font-medium">Return Status</th>
                    <th className="pb-3 font-medium">Current Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-4 pr-4">
                        <div className="flex flex-col gap-1">
                          <div className="font-medium">{item.product_name}</div>
                          {item.has_return && item.return && (
                            <div className="text-xs text-muted-foreground">
                              Returned on{" "}
                              {new Date(item.return.created_at).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant="secondary">{item.quantity}</Badge>
                      </td>
                      <td className="py-4 pr-4 font-semibold">
                        {formatCurrency(item.subtotal)}
                      </td>
                      <td className="py-4 pr-4">
                        {item.has_return && item.return ? (
                          <div className="flex flex-col gap-1">
                            <Badge
                              variant={
                                item.return.is_approved ? "default" : "destructive"
                              }
                              className={
                                item.return.is_approved
                                  ? "bg-orange-500 w-fit"
                                  : "bg-red-500 w-fit"
                              }
                            >
                              {item.return.is_approved ? "✓ Returned" : "✗ Rejected"}
                            </Badge>
                            <div className="text-xs text-muted-foreground">
                              Reason: {item.return.reason}
                            </div>
                            {item.return.is_restocked && (
                              <div className="text-xs text-blue-600 font-medium">
                                Restocked
                              </div>
                            )}
                            {item.return.admin_notes && (
                              <div className="text-xs text-muted-foreground italic">
                                Note: {item.return.admin_notes}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Not returned
                          </span>
                        )}
                      </td>
                      <td className="py-4">
                        {item.product ? (
                          <Badge
                            variant={
                              item.product.current_qty > 10
                                ? "default"
                                : item.product.current_qty > 0
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {item.product.current_qty} in stock
                          </Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Product deleted
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t font-semibold">
                    <td colSpan={4} className="py-4 pr-4 text-right">
                      Total:
                    </td>
                    <td className="py-4 pr-4 text-lg">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
