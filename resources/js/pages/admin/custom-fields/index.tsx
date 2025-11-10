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
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type CustomProductField } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Eye,
    EyeOff,
    Pencil,
    Plus,
    Settings,
    Trash2,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin Dashboard',
        href: '/admin/dashboard',
    },
    {
        title: 'Custom Fields',
        href: '/admin/custom-fields',
    },
];

interface CustomFieldsIndexProps {
    customFields: CustomProductField[];
}

const fieldTypeIcons: Record<string, { icon: LucideIcon; label: string }> = {
    text: { icon: Settings, label: 'Text' },
    number: { icon: Settings, label: 'Number' },
    textarea: { icon: Settings, label: 'Textarea' },
    date: { icon: Settings, label: 'Date' },
    checkbox: { icon: Settings, label: 'Checkbox' },
    select: { icon: Settings, label: 'Select' },
};

export default function CustomFieldsIndex({
    customFields,
}: CustomFieldsIndexProps) {
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [editingField, setEditingField] = useState<CustomProductField | null>(
        null
    );
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const { data, setData, post, reset, processing, errors } = useForm({
        field_label: '',
        field_type: 'text' as CustomProductField['field_type'],
        field_options: [] as string[],
        is_required: false,
        is_visible: true,
    });

    const editForm = useForm({
        field_label: '',
        field_options: [] as string[],
        is_required: false,
        is_visible: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/custom-fields', {
            preserveScroll: true,
            onSuccess: () => {
                setIsAddDialogOpen(false);
                reset();
            },
        });
    };

    const handleEdit = (field: CustomProductField) => {
        setEditingField(field);
        editForm.setData({
            field_label: field.field_label,
            field_options: field.field_options || [],
            is_required: field.is_required,
            is_visible: field.is_visible,
        });
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingField) return;

        editForm.put(`/admin/custom-fields/${editingField.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingField(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure? This will remove the field and all its data from products.')) {
            setDeletingId(id);
            router.delete(`/admin/custom-fields/${id}`, {
                preserveScroll: true,
                onFinish: () => setDeletingId(null),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Custom Fields" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Custom Product Fields</h1>
                        <p className="text-muted-foreground text-sm">
                            Add and manage custom fields for your products
                        </p>
                    </div>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="size-4" />
                                Add Custom Field
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle>Add Custom Field</DialogTitle>
                                    <DialogDescription>
                                        Create a new custom field for your products
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="field_label">Field Label *</Label>
                                        <Input
                                            id="field_label"
                                            value={data.field_label}
                                            onChange={(e) =>
                                                setData('field_label', e.target.value)
                                            }
                                            placeholder="e.g., Brand Name"
                                        />
                                        {errors.field_label && (
                                            <p className="text-destructive text-sm">
                                                {errors.field_label}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="field_type">Field Type *</Label>
                                        <Select
                                            value={data.field_type}
                                            onValueChange={(value: any) =>
                                                setData('field_type', value)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="text">Text</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                                <SelectItem value="textarea">
                                                    Textarea
                                                </SelectItem>
                                                <SelectItem value="date">Date</SelectItem>
                                                <SelectItem value="checkbox">
                                                    Checkbox
                                                </SelectItem>
                                                <SelectItem value="select">Select</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="is_required"
                                            checked={data.is_required}
                                            onCheckedChange={(checked) =>
                                                setData('is_required', checked as boolean)
                                            }
                                        />
                                        <Label htmlFor="is_required" className="font-normal">
                                            Required field
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="is_visible"
                                            checked={data.is_visible}
                                            onCheckedChange={(checked) =>
                                                setData('is_visible', checked as boolean)
                                            }
                                        />
                                        <Label htmlFor="is_visible" className="font-normal">
                                            Visible in forms
                                        </Label>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setIsAddDialogOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Adding...' : 'Add Field'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Fields List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Custom Fields</CardTitle>
                        <CardDescription>
                            {customFields.length === 0
                                ? 'No custom fields yet'
                                : `${customFields.length} custom field(s)`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {customFields.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Settings className="text-muted-foreground mb-4 size-12" />
                                <h3 className="mb-2 font-semibold">
                                    No custom fields yet
                                </h3>
                                <p className="text-muted-foreground mb-4 text-sm">
                                    Add custom fields to extend your product data
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {customFields.map((field) => (
                                    <div
                                        key={field.id}
                                        className="flex items-center justify-between rounded-lg border p-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            {field.is_visible ? (
                                                <Eye className="text-muted-foreground size-5" />
                                            ) : (
                                                <EyeOff className="text-muted-foreground size-5" />
                                            )}
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">
                                                        {field.field_label}
                                                    </span>
                                                    <span className="bg-secondary text-secondary-foreground rounded px-2 py-0.5 text-xs">
                                                        {field.field_type}
                                                    </span>
                                                    {field.is_required && (
                                                        <span className="text-destructive text-xs">
                                                            Required
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground text-sm">
                                                    Database: {field.db_column_name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleEdit(field)}
                                            >
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => handleDelete(field.id)}
                                                disabled={deletingId === field.id}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Edit Dialog */}
                <Dialog
                    open={editingField !== null}
                    onOpenChange={(open) => !open && setEditingField(null)}
                >
                    <DialogContent>
                        <form onSubmit={handleUpdate}>
                            <DialogHeader>
                                <DialogTitle>Edit Custom Field</DialogTitle>
                                <DialogDescription>
                                    Update field settings
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit_field_label">Field Label *</Label>
                                    <Input
                                        id="edit_field_label"
                                        value={editForm.data.field_label}
                                        onChange={(e) =>
                                            editForm.setData('field_label', e.target.value)
                                        }
                                    />
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="edit_is_required"
                                        checked={editForm.data.is_required}
                                        onCheckedChange={(checked) =>
                                            editForm.setData(
                                                'is_required',
                                                checked as boolean
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="edit_is_required"
                                        className="font-normal"
                                    >
                                        Required field
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="edit_is_visible"
                                        checked={editForm.data.is_visible}
                                        onCheckedChange={(checked) =>
                                            editForm.setData(
                                                'is_visible',
                                                checked as boolean
                                            )
                                        }
                                    />
                                    <Label
                                        htmlFor="edit_is_visible"
                                        className="font-normal"
                                    >
                                        Visible in forms
                                    </Label>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingField(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={editForm.processing}
                                >
                                    {editForm.processing ? 'Updating...' : 'Update Field'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
