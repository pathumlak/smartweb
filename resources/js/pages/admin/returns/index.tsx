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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/layouts/app-layout";
import {
  ArrowLeftRight,
  Check,
  Package,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

interface ExchangedProduct {
  id: number;
  name: string;
  quantity: number;
}

interface Return {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  product_name: string;
  quantity: number;
  reason: string;
  admin_notes: string | null;
  is_approved: boolean;
  is_restocked: boolean;
  exchanged_product: ExchangedProduct | null;
  created_at: string;
}

interface Product {
  id: number;
  name: string;
  selling_price: number;
  qty: number;
}

interface Props {
  returns: Return[];
}

export default function ReturnsIndex({ returns }: Props) {
  const [exchangeDialogOpen, setExchangeDialogOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const { data, setData, post, processing, reset } = useForm({
    exchanged_product_id: "",
    exchanged_quantity: 1,
  });

  useEffect(() => {
    if (exchangeDialogOpen) {
      // Fetch available products
      fetch("/admin/returns/products")
        .then((res) => res.json())
        .then((data) => setProducts(data))
        .catch((err) => console.error("Failed to fetch products:", err));
    }
  }, [exchangeDialogOpen]);

  const handleCreateReturn = () => {
    router.visit("/admin/returns/create");
  };

  const handleExchange = (returnItem: Return) => {
    setSelectedReturn(returnItem);
    setExchangeDialogOpen(true);
    reset();
  };

  const handleExchangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReturn) return;

    post(`/admin/returns/${selectedReturn.id}/exchange`, {
      preserveScroll: true,
      onSuccess: () => {
        setExchangeDialogOpen(false);
        setSelectedReturn(null);
        reset();
      },
    });
  };

  const selectedProduct = products.find(
    (p) => p.id.toString() === data.exchanged_product_id
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <AppLayout>
      <div className="space-y-6 p-4">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Returns & Exchanges</h1>
            <p className="text-muted-foreground mt-2">
              Manage product returns and process exchanges
            </p>
          </div>
          <Button onClick={handleCreateReturn}>
            <Plus className="h-4 w-4 mr-2" />
            Process Return
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Returns
              </CardTitle>
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{returns.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <Check className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {returns.filter((r) => r.is_approved).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <X className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {returns.filter((r) => !r.is_approved).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Exchanged</CardTitle>
              <ArrowLeftRight className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {returns.filter((r) => r.exchanged_product).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Returns Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Returns</CardTitle>
            <CardDescription>
              View and manage all product returns and exchanges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm">
                    <th className="pb-3 pr-4 font-medium">Order</th>
                    <th className="pb-3 pr-4 font-medium">Customer</th>
                    <th className="pb-3 pr-4 font-medium">Product</th>
                    <th className="pb-3 pr-4 font-medium">Reason</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 pr-4 font-medium">Restocked</th>
                    <th className="pb-3 pr-4 font-medium">Exchange</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {returns.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Package className="h-12 w-12 text-muted-foreground/50" />
                          <p className="text-muted-foreground">
                            No returns yet. Returns will appear here once
                            processed.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    returns.map((returnItem) => (
                      <tr key={returnItem.id} className="border-b last:border-0">
                        <td className="py-4 pr-4">
                          <div className="font-medium">
                            {returnItem.order_number}
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {returnItem.customer_name}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {returnItem.customer_email}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {returnItem.product_name}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              Qty: {returnItem.quantity}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex flex-col">
                            <span className="capitalize">
                              {returnItem.reason}
                            </span>
                            {returnItem.admin_notes && (
                              <span className="text-xs text-muted-foreground">
                                {returnItem.admin_notes}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <Badge
                            variant={
                              returnItem.is_approved ? "default" : "destructive"
                            }
                            className={
                              returnItem.is_approved
                                ? "bg-green-500"
                                : "bg-red-500"
                            }
                          >
                            {returnItem.is_approved ? (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                Approved
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3 mr-1" />
                                Rejected
                              </>
                            )}
                          </Badge>
                        </td>
                        <td className="py-4 pr-4">
                          {returnItem.is_approved ? (
                            <Badge
                              variant={
                                returnItem.is_restocked ? "default" : "secondary"
                              }
                              className={
                                returnItem.is_restocked ? "bg-blue-500" : ""
                              }
                            >
                              {returnItem.is_restocked ? "Yes" : "No"}
                            </Badge>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              N/A
                            </span>
                          )}
                        </td>
                        <td className="py-4 pr-4">
                          {returnItem.exchanged_product ? (
                            <div className="flex flex-col">
                              <Badge variant="outline" className="w-fit">
                                <ArrowLeftRight className="h-3 w-3 mr-1" />
                                Exchanged
                              </Badge>
                              <span className="text-xs text-muted-foreground mt-1">
                                {returnItem.exchanged_product.name} (
                                {returnItem.exchanged_product.quantity})
                              </span>
                            </div>
                          ) : returnItem.is_approved ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleExchange(returnItem)}
                            >
                              <ArrowLeftRight className="h-3 w-3 mr-1" />
                              Exchange
                            </Button>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              N/A
                            </span>
                          )}
                        </td>
                        <td className="py-4 text-sm text-muted-foreground">
                          {new Date(returnItem.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Exchange Dialog */}
        <Dialog open={exchangeDialogOpen} onOpenChange={setExchangeDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Process Exchange</DialogTitle>
              <DialogDescription>
                Select a replacement product for the returned item
              </DialogDescription>
            </DialogHeader>

            {selectedReturn && (
              <form onSubmit={handleExchangeSubmit} className="space-y-4">
                {/* Returned Item Info */}
                <div className="rounded-lg border bg-muted p-3">
                  <p className="text-sm font-medium mb-1">Returned Item:</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedReturn.product_name} (Qty:{" "}
                    {selectedReturn.quantity})
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Order: {selectedReturn.order_number}
                  </p>
                </div>

                {/* Product Selection */}
                <div className="space-y-2">
                  <Label htmlFor="product">
                    Replacement Product <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={data.exchanged_product_id}
                    onValueChange={(value) =>
                      setData("exchanged_product_id", value)
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground">
                          Loading products...
                        </div>
                      ) : (
                        products.map((product) => (
                          <SelectItem
                            key={product.id}
                            value={product.id.toString()}
                          >
                            {product.name} - {formatCurrency(product.selling_price)} (
                            Stock: {product.qty})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Quantity */}
                <div className="space-y-2">
                  <Label htmlFor="quantity">
                    Quantity <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={selectedProduct?.qty || 999}
                    value={data.exchanged_quantity}
                    onChange={(e) =>
                      setData("exchanged_quantity", parseInt(e.target.value))
                    }
                    required
                  />
                  {selectedProduct && (
                    <p className="text-sm text-muted-foreground">
                      Available stock: {selectedProduct.qty}
                    </p>
                  )}
                </div>

                {/* Total Info */}
                {selectedProduct && (
                  <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-3">
                    <p className="text-sm font-medium">Exchange Summary:</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedProduct.name} x {data.exchanged_quantity} ={" "}
                      {formatCurrency(
                        selectedProduct.selling_price * data.exchanged_quantity
                      )}
                    </p>
                  </div>
                )}

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setExchangeDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={processing}>
                    {processing ? "Processing..." : "Complete Exchange"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
