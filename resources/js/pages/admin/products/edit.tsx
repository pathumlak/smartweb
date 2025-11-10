import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import {
    type BreadcrumbItem,
    type Product,
    type ProductFieldSetting,
    type CustomProductField,
} from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { Package, Upload, X } from 'lucide-react';
import { useState } from 'react';

interface ProductEditProps {
    product: Product;
    fieldSettings: ProductFieldSetting[];
    customFields: CustomProductField[];
}

export default function ProductEdit({ product, fieldSettings, customFields }: ProductEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Admin Dashboard',
            href: '/admin/dashboard',
        },
        {
            title: 'Products',
            href: '/admin/products',
        },
        {
            title: `Edit ${product.name}`,
            href: `/admin/products/${product.id}/edit`,
        },
    ];

    const initialData: any = {
        name: product.name || '',
        selling_price: product.selling_price?.toString() || '',
        cost_price: product.cost_price?.toString() || '',
        description: product.description || '',
        image: null as File | null,
        qty: product.qty?.toString() || '',
        _method: 'PUT',
    };

    // Add custom field values from product
    customFields.forEach((field) => {
        initialData[field.db_column_name] = (product as any)[field.db_column_name] ||
            (field.field_type === 'checkbox' ? false : '');
    });

    const { data, setData, post, processing, errors } = useForm(initialData);

    const [imagePreview, setImagePreview] = useState<string | null>(
        product.image_url || null
    );

    const isFieldVisible = (fieldName: string) => {
        return fieldSettings.some(
            (f) => f.field_name === fieldName && f.is_visible
        );
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('image', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setData('image', null);
        setImagePreview(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/admin/products/${product.id}`);
    };

    const handleCustomFieldChange = (fieldName: string, value: any) => {
        setData((prevData) => ({
            ...prevData,
            [fieldName]: value,
        }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${product.name}`} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <Card className="mx-auto w-full max-w-2xl">
                    <CardHeader>
                        <CardTitle>Edit Product</CardTitle>
                        <CardDescription>
                            Update product information
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name Field */}
                            {isFieldVisible('name') && (
                                <div className="space-y-2">
                                    <Label htmlFor="name">Product Name *</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder="Enter product name"
                                        className={errors.name ? 'border-destructive' : ''}
                                    />
                                    {errors.name && (
                                        <p className="text-destructive text-sm">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Selling Price Field */}
                            {isFieldVisible('selling_price') && (
                                <div className="space-y-2">
                                    <Label htmlFor="selling_price">Selling Price *</Label>
                                    <Input
                                        id="selling_price"
                                        type="number"
                                        step="0.01"
                                        value={data.selling_price}
                                        onChange={(e) =>
                                            setData('selling_price', e.target.value)
                                        }
                                        placeholder="0.00"
                                        className={
                                            errors.selling_price
                                                ? 'border-destructive'
                                                : ''
                                        }
                                    />
                                    {errors.selling_price && (
                                        <p className="text-destructive text-sm">
                                            {errors.selling_price}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Cost Price Field */}
                            {isFieldVisible('cost_price') && (
                                <div className="space-y-2">
                                    <Label htmlFor="cost_price">Cost Price *</Label>
                                    <Input
                                        id="cost_price"
                                        type="number"
                                        step="0.01"
                                        value={data.cost_price}
                                        onChange={(e) =>
                                            setData('cost_price', e.target.value)
                                        }
                                        placeholder="0.00"
                                        className={
                                            errors.cost_price ? 'border-destructive' : ''
                                        }
                                    />
                                    {errors.cost_price && (
                                        <p className="text-destructive text-sm">
                                            {errors.cost_price}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Quantity Field */}
                            {isFieldVisible('qty') && (
                                <div className="space-y-2">
                                    <Label htmlFor="qty">Quantity *</Label>
                                    <Input
                                        id="qty"
                                        type="number"
                                        value={data.qty}
                                        onChange={(e) => setData('qty', e.target.value)}
                                        placeholder="0"
                                        className={errors.qty ? 'border-destructive' : ''}
                                    />
                                    {errors.qty && (
                                        <p className="text-destructive text-sm">
                                            {errors.qty}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Description Field */}
                            {isFieldVisible('description') && (
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData('description', e.target.value)
                                        }
                                        placeholder="Enter product description"
                                        rows={4}
                                        className={
                                            errors.description ? 'border-destructive' : ''
                                        }
                                    />
                                    {errors.description && (
                                        <p className="text-destructive text-sm">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Image Field */}
                            {isFieldVisible('image') && (
                                <div className="space-y-2">
                                    <Label htmlFor="image">Product Image</Label>
                                    <div className="space-y-4">
                                        {imagePreview ? (
                                            <div className="relative inline-block">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="h-40 w-auto rounded-lg border object-cover"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute -right-2 -top-2 size-8 rounded-full"
                                                    onClick={removeImage}
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </div>
                                        ) : (
                                            <label
                                                htmlFor="image"
                                                className="flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors"
                                            >
                                                <Upload className="mb-2 size-8 text-muted-foreground" />
                                                <span className="text-muted-foreground text-sm">
                                                    Click to upload image
                                                </span>
                                                <span className="text-muted-foreground text-xs">
                                                    PNG, JPG up to 2MB
                                                </span>
                                            </label>
                                        )}
                                        <Input
                                            id="image"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </div>
                                    {errors.image && (
                                        <p className="text-destructive text-sm">
                                            {errors.image}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Custom Fields */}
                            {customFields.map((field) => (
                                <div key={field.id} className="space-y-2">
                                    <Label htmlFor={field.db_column_name}>
                                        {field.field_label} {field.is_required && '*'}
                                    </Label>

                                    {field.field_type === 'text' && (
                                        <Input
                                            id={field.db_column_name}
                                            value={data[field.db_column_name] || ''}
                                            onChange={(e) =>
                                                handleCustomFieldChange(
                                                    field.db_column_name,
                                                    e.target.value
                                                )
                                            }
                                            placeholder={`Enter ${field.field_label.toLowerCase()}`}
                                            className={
                                                errors[field.db_column_name]
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                    )}

                                    {field.field_type === 'number' && (
                                        <Input
                                            id={field.db_column_name}
                                            type="number"
                                            step="0.01"
                                            value={data[field.db_column_name] || ''}
                                            onChange={(e) =>
                                                handleCustomFieldChange(
                                                    field.db_column_name,
                                                    e.target.value
                                                )
                                            }
                                            placeholder="0"
                                            className={
                                                errors[field.db_column_name]
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                    )}

                                    {field.field_type === 'textarea' && (
                                        <Textarea
                                            id={field.db_column_name}
                                            value={data[field.db_column_name] || ''}
                                            onChange={(e) =>
                                                handleCustomFieldChange(
                                                    field.db_column_name,
                                                    e.target.value
                                                )
                                            }
                                            placeholder={`Enter ${field.field_label.toLowerCase()}`}
                                            rows={4}
                                            className={
                                                errors[field.db_column_name]
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                    )}

                                    {field.field_type === 'date' && (
                                        <Input
                                            id={field.db_column_name}
                                            type="date"
                                            value={data[field.db_column_name] || ''}
                                            onChange={(e) =>
                                                handleCustomFieldChange(
                                                    field.db_column_name,
                                                    e.target.value
                                                )
                                            }
                                            className={
                                                errors[field.db_column_name]
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                    )}

                                    {field.field_type === 'checkbox' && (
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id={field.db_column_name}
                                                checked={data[field.db_column_name] || false}
                                                onCheckedChange={(checked) =>
                                                    handleCustomFieldChange(
                                                        field.db_column_name,
                                                        checked as boolean
                                                    )
                                                }
                                            />
                                            <Label
                                                htmlFor={field.db_column_name}
                                                className="font-normal"
                                            >
                                                {field.field_label}
                                            </Label>
                                        </div>
                                    )}

                                    {errors[field.db_column_name] && (
                                        <p className="text-destructive text-sm">
                                            {errors[field.db_column_name]}
                                        </p>
                                    )}
                                </div>
                            ))}

                            {/* Form Actions */}
                            <div className="flex gap-3 pt-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1"
                                >
                                    {processing ? (
                                        'Updating...'
                                    ) : (
                                        <>
                                            <Package className="size-4" />
                                            Update Product
                                        </>
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    asChild
                                    disabled={processing}
                                >
                                    <Link href="/admin/products">Cancel</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
