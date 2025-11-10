import { router, useForm } from "@inertiajs/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import AppLayout from "@/layouts/app-layout";
import {
  AlertCircle,
  ArrowLeft,
  Package,
  Search,
  User,
} from "lucide-react";
import { useState } from "react";

interface Product {
  id: number;
  current_qty: number;
}

interface ReturnInfo {
  id: number;
  reason: string;
  is_approved: boolean;
  is_restocked: boolean;
  created_at: string;
}

interface OrderItem {
  id: number;
  product_id: number;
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
  created_at: string;
  items: OrderItem[];
}

interface Props {
  order?: Order;
}

export default function ReturnsCreate({ order }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<number | null>(null);

  const { data, setData, post, processing, errors } = useForm({
    order_item_id: "",
    reason: "",
    admin_notes: "",
    is_approved: true,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.post("/admin/returns/search", { search: searchQuery });
  };

  const handleBack = () => {
    router.visit("/admin/returns");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    post("/admin/returns", {
      preserveScroll: true,
      onSuccess: () => {
        router.visit("/admin/returns");
      },
    });
  };

  const handleSelectItem = (itemId: number) => {
    setSelectedItem(itemId);
    setData("order_item_id", itemId.toString());
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const predefinedReasons = [
    "Size Issue",
    "Wrong Item",
    "Defective",
    "Damaged",
    "Expired",
    "Not as Described",
    "Changed Mind",
    "Other",
  ];

  return (
    <AppLayout>
      <div className="space-y-6 p-4">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Returns
          </Button>
          <h1 className="text-3xl font-bold">Process Return</h1>
          <p className="text-muted-foreground mt-2">
            Search for an order and process a return
          </p>
        </div>

        {/* Search Order */}
        {!order && (
          <Card>
            <CardHeader>
              <CardTitle>Search Order</CardTitle>
              <CardDescription>
                Enter order number or order ID to find the order
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Enter order number (e.g., ORD-20250113-000001) or ID"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Order Details */}
        {order && (
          <>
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
                    <p className="font-medium">{order.user.email}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Order Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Order Number
                    </p>
                    <p className="font-medium">{order.order_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Order Date</p>
                    <p className="font-medium">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Amount
                    </p>
                    <p className="font-medium">
                      {formatCurrency(order.total_amount)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>Select Item to Return</CardTitle>
                <CardDescription>
                  Click on an item to select it for return
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {order.items.map((item) => {
                    const isReturned = item.has_return;
                    const isDisabled = isReturned;

                    return (
                      <div
                        key={item.id}
                        onClick={() => !isDisabled && handleSelectItem(item.id)}
                        className={`p-4 border rounded-lg transition-all ${
                          isDisabled
                            ? "opacity-50 cursor-not-allowed bg-muted"
                            : selectedItem === item.id
                            ? "border-primary bg-primary/5 ring-2 ring-primary cursor-pointer"
                            : "hover:border-primary/50 hover:bg-accent cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium">{item.product_name}</h4>
                              {selectedItem === item.id && !isDisabled && (
                                <Badge variant="default">Selected</Badge>
                              )}
                              {isReturned && item.return && (
                                <Badge
                                  variant={
                                    item.return.is_approved
                                      ? "default"
                                      : "destructive"
                                  }
                                  className={
                                    item.return.is_approved
                                      ? "bg-orange-500"
                                      : "bg-red-500"
                                  }
                                >
                                  {item.return.is_approved
                                    ? "✓ Returned (Approved)"
                                    : "✗ Returned (Rejected)"}
                                </Badge>
                              )}
                            </div>
                            <div className="flex gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                              <span>Qty: {item.quantity}</span>
                              <span>Price: {formatCurrency(item.price)}</span>
                              <span>
                                Subtotal: {formatCurrency(item.subtotal)}
                              </span>
                              {item.product && (
                                <span>
                                  Current Stock: {item.product.current_qty}
                                </span>
                              )}
                            </div>
                            {isReturned && item.return && (
                              <div className="mt-2 p-2 rounded bg-muted">
                                <p className="text-xs font-medium">
                                  Return Details:
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Reason: {item.return.reason} | Date:{" "}
                                  {new Date(
                                    item.return.created_at
                                  ).toLocaleDateString()}{" "}
                                  {item.return.is_restocked && "| Restocked: Yes"}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {order.items.every((item) => item.has_return) && (
                  <div className="mt-4 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800">
                    <div className="flex gap-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                          All Items Already Returned
                        </p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          All items in this order have already been processed for
                          return. No further returns can be made.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Return Form */}
            {selectedItem && (
              <Card>
                <CardHeader>
                  <CardTitle>Return Details</CardTitle>
                  <CardDescription>
                    Provide reason and decide whether to approve the return
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Reason */}
                    <div className="space-y-2">
                      <Label htmlFor="reason">
                        Return Reason <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={data.reason}
                        onValueChange={(value) => setData("reason", value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a reason" />
                        </SelectTrigger>
                        <SelectContent>
                          {predefinedReasons.map((reason) => (
                            <SelectItem
                              key={reason}
                              value={reason.toLowerCase()}
                            >
                              {reason}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.reason && (
                        <p className="text-sm text-red-500">{errors.reason}</p>
                      )}
                    </div>

                    {/* Admin Notes */}
                    <div className="space-y-2">
                      <Label htmlFor="admin_notes">Admin Notes (Optional)</Label>
                      <Textarea
                        id="admin_notes"
                        placeholder="Add any additional notes about this return..."
                        value={data.admin_notes}
                        onChange={(e) =>
                          setData("admin_notes", e.target.value)
                        }
                        rows={3}
                      />
                    </div>

                    {/* Approval Status */}
                    <div className="space-y-2">
                      <Label htmlFor="is_approved">
                        Approval Status <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={data.is_approved ? "true" : "false"}
                        onValueChange={(value) =>
                          setData("is_approved", value === "true")
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Approve Return</SelectItem>
                          <SelectItem value="false">Reject Return</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Restock Info */}
                    <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-4">
                      <div className="flex gap-3">
                        <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-medium text-sm">
                            Automatic Restock Information
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {data.is_approved ? (
                              <>
                                If approved, items will be{" "}
                                <strong>automatically restocked</strong> unless
                                the reason is "expired", "defective", or
                                "damaged".
                              </>
                            ) : (
                              <>
                                Rejected returns will <strong>NOT</strong> be
                                restocked. The inventory will remain as is.
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-2 justify-end pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleBack}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={processing}>
                        {processing ? "Processing..." : "Process Return"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
