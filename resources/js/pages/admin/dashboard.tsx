import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem, type User } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Shield, User as UserIcon, Users } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin Dashboard',
        href: '/admin/dashboard',
    },
];

interface AdminDashboardProps {
    users: User[];
}

export default function AdminDashboard({ users }: AdminDashboardProps) {
    const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

    const handleRoleChange = (userId: number, newRole: 'user' | 'admin') => {
        setUpdatingUserId(userId);

        router.put(
            `/admin/users/${userId}/role`,
            { role: newRole },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingUserId(null),
            }
        );
    };

    const adminCount = users.filter((user) => user.role === 'admin').length;
    const userCount = users.filter((user) => user.role === 'user').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Stats Cards */}
                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <Users className="size-4" />
                                Total Users
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.length}</div>
                            <p className="text-muted-foreground text-xs">
                                Registered accounts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <Shield className="size-4" />
                                Administrators
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{adminCount}</div>
                            <p className="text-muted-foreground text-xs">
                                Admin accounts
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm font-medium">
                                <UserIcon className="size-4" />
                                Regular Users
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{userCount}</div>
                            <p className="text-muted-foreground text-xs">
                                Standard accounts
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* User Management Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>User Management</CardTitle>
                        <CardDescription>
                            Manage user roles and permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b text-left text-sm">
                                        <th className="pb-3 pr-4 font-medium">
                                            Name
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            Email
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            Role
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            Joined
                                        </th>
                                        <th className="pb-3 font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="border-b last:border-0"
                                        >
                                            <td className="py-3 pr-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10">
                                                        <UserIcon className="size-4" />
                                                    </div>
                                                    <span className="font-medium">
                                                        {user.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="text-muted-foreground py-3 pr-4 text-sm">
                                                {user.email}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                                                        user.role === 'admin'
                                                            ? 'bg-primary/10 text-primary'
                                                            : 'bg-secondary text-secondary-foreground'
                                                    }`}
                                                >
                                                    {user.role === 'admin' && (
                                                        <Shield className="size-3" />
                                                    )}
                                                    {user.role === 'user' && (
                                                        <UserIcon className="size-3" />
                                                    )}
                                                    {user.role
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        user.role.slice(1)}
                                                </span>
                                            </td>
                                            <td className="text-muted-foreground py-3 pr-4 text-sm">
                                                {new Date(
                                                    user.created_at
                                                ).toLocaleDateString()}
                                            </td>
                                            <td className="py-3">
                                                <Select
                                                    value={user.role}
                                                    onValueChange={(value) =>
                                                        handleRoleChange(
                                                            user.id,
                                                            value as
                                                                | 'user'
                                                                | 'admin'
                                                        )
                                                    }
                                                    disabled={
                                                        updatingUserId ===
                                                        user.id
                                                    }
                                                >
                                                    <SelectTrigger className="w-[130px]">
                                                        <SelectValue placeholder="Select role" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="user">
                                                            <div className="flex items-center gap-2">
                                                                <UserIcon className="size-4" />
                                                                User
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="admin">
                                                            <div className="flex items-center gap-2">
                                                                <Shield className="size-4" />
                                                                Admin
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
