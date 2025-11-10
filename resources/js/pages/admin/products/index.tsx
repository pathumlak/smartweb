import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Product, type ProductFieldSetting, type CustomProductField } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    DollarSign,
    Edit,
    Eye,
    EyeOff,
    Package,
    Plus,
    Settings,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin Dashboard',
        href: '/admin/dashboard',
    },
    {
        title: 'Products',
        href: '/admin/products',
    },
];

interface ProductsIndexProps {
    products: Product[];
    fieldSettings: ProductFieldSetting[];
    customFields: CustomProductField[];
}

export default function ProductsIndex({ products, fieldSettings, customFields }: ProductsIndexProps) {
    const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
    const [showFieldSettings, setShowFieldSettings] = useState(false);
    const [localFieldSettings, setLocalFieldSettings] = useState(fieldSettings);
    const [localCustomFields, setLocalCustomFields] = useState(customFields);

    const handleDelete = () => {
        if (!deletingProduct) return;

        router.delete(`/admin/products/${deletingProduct.id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingProduct(null),
        });
    };

    const handleFieldSettingsUpdate = () => {
        router.post(
            '/admin/products/field-settings',
            {
                settings: localFieldSettings.map((s) => ({
                    id: s.id,
                    is_visible: s.is_visible,
                })),
                customFieldSettings: localCustomFields.map((f) => ({
                    id: f.id,
                    is_visible: f.is_visible,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => setShowFieldSettings(false),
            }
        );
    };

    const toggleFieldVisibility = (fieldId: number) => {
        setLocalFieldSettings((prev) =>
            prev.map((field) =>
                field.id === fieldId
                    ? { ...field, is_visible: !field.is_visible }
                    : field
            )
        );
    };

    const toggleCustomFieldVisibility = (fieldId: number) => {
        setLocalCustomFields((prev) =>
            prev.map((field) =>
                field.id === fieldId
                    ? { ...field, is_visible: !field.is_visible }
                    : field
            )
        );
    };

    const visibleFields = fieldSettings.filter((f) => f.is_visible);
    const totalValue = products.reduce(
        (sum, p) => sum + p.selling_price * p.qty,
        0
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products Management" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Stats Cards */}
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <Package className="size-4" />
                                Total Products
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{products.length}</div>
                            <p className="text-muted-foreground text-xs">
                                In inventory
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <DollarSign className="size-4" />
                                Total Value
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                ${totalValue.toFixed(2)}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Inventory value
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <Package className="size-4" />
                                Low Stock
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {products.filter((p) => p.qty < 10).length}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Items below 10 units
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Products Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Products</CardTitle>
                                <CardDescription>
                                    Manage your product inventory
                                </CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowFieldSettings(true)}
                                >
                                    <Settings className="size-4" />
                                    Field Settings
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href="/admin/products/create">
                                        <Plus className="size-4" />
                                        Add Product
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b text-left text-sm">
                                        {visibleFields.map((field) => (
                                            <th key={field.id} className="pb-3 pr-4 font-medium">
                                                {field.field_name
                                                    .split('_')
                                                    .map(
                                                        (w) =>
                                                            w.charAt(0).toUpperCase() +
                                                            w.slice(1)
                                                    )
                                                    .join(' ')}
                                            </th>
                                        ))}
                                        {customFields
                                            .filter((field) => field.is_visible)
                                            .map((field) => (
                                                <th key={field.id} className="pb-3 pr-4 font-medium">
                                                    {field.field_label}
                                                </th>
                                            ))}
                                        <th className="pb-3 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={
                                                    visibleFields.length +
                                                    customFields.filter((f) => f.is_visible)
                                                        .length +
                                                    1
                                                }
                                                className="py-8 text-center text-muted-foreground"
                                            >
                                                No products found. Create your first product!
                                            </td>
                                        </tr>
                                    ) : (
                                        products.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="border-b last:border-0"
                                            >
                                                {visibleFields.map((field) => (
                                                    <td
                                                        key={field.id}
                                                        className="py-3 pr-4"
                                                    >
                                                        {field.field_name === 'name' && (
                                                            <span className="font-medium">
                                                                {product.name}
                                                            </span>
                                                        )}
                                                        {field.field_name === 'selling_price' && (
                                                            <span className="text-green-600">
                                                                ${product.selling_price}
                                                            </span>
                                                        )}
                                                        {field.field_name === 'cost_price' && (
                                                            <span className="text-muted-foreground">
                                                                ${product.cost_price}
                                                            </span>
                                                        )}
                                                        {field.field_name === 'description' && (
                                                            <span className="text-muted-foreground text-sm line-clamp-1">
                                                                {product.description || '-'}
                                                            </span>
                                                        )}
                                                        {field.field_name === 'image' && (
                                                            <div>
                                                                {product.image_url ? (
                                                                    <img
                                                                        src={product.image_url}
                                                                        alt={product.name}
                                                                        className="size-10 rounded object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="flex size-10 items-center justify-center rounded bg-secondary">
                                                                        <Package className="size-5 text-muted-foreground" />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                        {field.field_name === 'qty' && (
                                                            <span
                                                                className={
                                                                    product.qty < 10
                                                                        ? 'text-red-600 font-medium'
                                                                        : ''
                                                                }
                                                            >
                                                                {product.qty}
                                                            </span>
                                                        )}
                                                    </td>
                                                ))}
                                                {customFields
                                                    .filter((field) => field.is_visible)
                                                    .map((field) => (
                                                        <td
                                                            key={field.id}
                                                            className="py-3 pr-4"
                                                        >
                                                            {field.field_type === 'checkbox' ? (
                                                                <span>
                                                                    {product[
                                                                        field.db_column_name
                                                                    ] === 1 ||
                                                                    product[
                                                                        field.db_column_name
                                                                    ] === true
                                                                        ? 'Yes'
                                                                        : 'No'}
                                                                </span>
                                                            ) : field.field_type === 'date' ? (
                                                                <span>
                                                                    {product[field.db_column_name]
                                                                        ? new Date(
                                                                              product[
                                                                                  field.db_column_name
                                                                              ]
                                                                          ).toLocaleDateString()
                                                                        : '-'}
                                                                </span>
                                                            ) : field.field_type === 'number' ? (
                                                                <span>
                                                                    {product[field.db_column_name] ??
                                                                        '-'}
                                                                </span>
                                                            ) : (
                                                                <span className="text-sm line-clamp-1">
                                                                    {product[field.db_column_name] ||
                                                                        '-'}
                                                                </span>
                                                            )}
                                                        </td>
                                                    ))}
                                                <td className="py-3">
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            asChild
                                                        >
                                                            <Link
                                                                href={`/admin/products/${product.id}/edit`}
                                                            >
                                                                <Edit className="size-4" />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                setDeletingProduct(product)
                                                            }
                                                        >
                                                            <Trash2 className="size-4 text-destructive" />
                                                        </Button>
                                                    </div>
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

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={!!deletingProduct}
                onOpenChange={() => setDeletingProduct(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Product</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{deletingProduct?.name}"? This
                            action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeletingProduct(null)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Field Settings Dialog */}
            <Dialog open={showFieldSettings} onOpenChange={setShowFieldSettings}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Field Visibility Settings</DialogTitle>
                        <DialogDescription>
                            Choose which fields to display in the products table
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-3">
                            <h4 className="text-sm font-medium">Base Fields</h4>
                            {localFieldSettings.map((field) => (
                                <div key={field.id} className="flex items-center gap-3">
                                    <Checkbox
                                        id={`field-${field.id}`}
                                        checked={field.is_visible}
                                        onCheckedChange={() =>
                                            toggleFieldVisibility(field.id)
                                        }
                                    />
                                    <Label
                                        htmlFor={`field-${field.id}`}
                                        className="flex flex-1 items-center gap-2 text-sm font-normal cursor-pointer"
                                    >
                                        {field.is_visible ? (
                                            <Eye className="size-4 text-primary" />
                                        ) : (
                                            <EyeOff className="size-4 text-muted-foreground" />
                                        )}
                                        {field.field_name
                                            .split('_')
                                            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                                            .join(' ')}
                                    </Label>
                                </div>
                            ))}
                        </div>

                        {localCustomFields.length > 0 && (
                            <div className="space-y-3 border-t pt-3">
                                <h4 className="text-sm font-medium">Custom Fields</h4>
                                {localCustomFields.map((field) => (
                                    <div key={field.id} className="flex items-center gap-3">
                                        <Checkbox
                                            id={`custom-field-${field.id}`}
                                            checked={field.is_visible}
                                            onCheckedChange={() =>
                                                toggleCustomFieldVisibility(field.id)
                                            }
                                        />
                                        <Label
                                            htmlFor={`custom-field-${field.id}`}
                                            className="flex flex-1 items-center gap-2 text-sm font-normal cursor-pointer"
                                        >
                                            {field.is_visible ? (
                                                <Eye className="size-4 text-primary" />
                                            ) : (
                                                <EyeOff className="size-4 text-muted-foreground" />
                                            )}
                                            {field.field_label}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setLocalFieldSettings(fieldSettings);
                                setLocalCustomFields(customFields);
                                setShowFieldSettings(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleFieldSettingsUpdate}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
