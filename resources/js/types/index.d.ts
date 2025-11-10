import { InertiaLinkProps } from '@inertiajs/react';
import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Product {
    id: number;
    name: string;
    selling_price: number;
    cost_price: number;
    description?: string;
    image?: string;
    image_url?: string;
    qty: number;
    profit_margin?: number;
    created_at: string;
    updated_at: string;
    [key: string]: any; // Allow dynamic custom fields
}

export interface ProductFieldSetting {
    id: number;
    field_name: string;
    is_visible: boolean;
    order: number;
    created_at: string;
    updated_at: string;
}

export interface CustomProductField {
    id: number;
    field_name: string;
    field_label: string;
    field_type: 'text' | 'number' | 'textarea' | 'date' | 'checkbox' | 'select';
    field_options?: string[];
    is_required: boolean;
    is_visible: boolean;
    order: number;
    db_column_name: string;
    created_at: string;
    updated_at: string;
}
