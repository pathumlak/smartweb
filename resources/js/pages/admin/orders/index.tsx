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
import {
  DollarSign,
  Eye,
  Package,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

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
  user: {
    id: number;
    name: string;
    email: string;
  };
  total_amount: number;
  status: "pending" | "completed" | "cancelled";
  items_count: number;
  created_at: string;
  items: OrderItem[];
}

interface Stats {
  total_sales: number;
  total_orders: number;
  today_sales: number;
  today_orders: number;
}

interface Props {
  orders: Order[];
  stats: Stats;
}

export default function OrdersIndex({ orders, stats }: Props) {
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

  const handleViewOrder = (orderId: number) => {
    router.visit(`/admin/orders/${orderId}`);
  };

  return (
    <AppLayout>
      <div className="space-y-6 p-4">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold">Orders & Sales</h1>
          <p className="text-muted-foreground mt-2">
            View all orders, customer purchases, and sales analytics
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.total_sales)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                From {stats.total_orders} orders
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Orders
              </CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_orders}</div>
              <p className="text-xs text-muted-foreground mt-1">
                All time orders
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Sales
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.today_sales)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                From {stats.today_orders} orders today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg Order Value
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  stats.total_orders > 0
                    ? stats.total_sales / stats.total_orders
                    : 0
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Per order average
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>
              A list of all orders with customer and product details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm">
                    <th className="pb-3 pr-4 font-medium">Order Number</th>
                    <th className="pb-3 pr-4 font-medium">Customer</th>
                    <th className="pb-3 pr-4 font-medium">Items</th>
                    <th className="pb-3 pr-4 font-medium">Products</th>
                    <th className="pb-3 pr-4 font-medium">Total</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 pr-4 font-medium">Date</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
                          <p className="text-muted-foreground">
                            No orders yet. Orders will appear here once customers
                            make purchases.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.id} className="border-b last:border-0">
                        <td className="py-3 pr-4 font-medium">
                          {order.order_number}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-col">
                            <span className="font-medium">{order.user.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {order.user.email}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="secondary">{order.items_count}</Badge>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-col gap-1 max-w-xs">
                            {order.items.slice(0, 2).map((item) => (
                              <div
                                key={item.id}
                                className="text-sm text-muted-foreground"
                              >
                                {item.product_name} x{item.quantity}
                              </div>
                            ))}
                            {order.items.length > 2 && (
                              <span className="text-xs text-muted-foreground">
                                +{order.items.length - 2} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-semibold">
                          {formatCurrency(order.total_amount)}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge
                            className={getStatusColor(order.status)}
                            variant="default"
                          >
                            {order.status}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewOrder(order.id)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
