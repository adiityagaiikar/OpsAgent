import {
    LayoutDashboard,
    MessageSquare,
    Truck,
    Package,
    Wallet,
    Warehouse,
    Settings,
    LogOut,
    AlertTriangle
} from 'lucide-react';

export const manufacturerItems = [
    {
        title: 'Overview',
        href: '/manufacturer',
        icon: LayoutDashboard,
    },
    {
        title: 'Incoming Orders',
        href: '/manufacturer/orders',
        icon: Truck,
    },
    {
        title: 'Messages',
        href: '/manufacturer/chat',
        icon: MessageSquare,
    },
    {
        title: 'Product Catalog',
        href: '/manufacturer/products',
        icon: Package,
    },
    {
        title: 'Wallet',
        href: '/manufacturer/wallet',
        icon: Wallet,
    },
    {
        title: 'Payment Alerts',
        href: '/manufacturer/payment-alerts',
        icon: AlertTriangle,
    },
];

export const dashboardItems = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'OpsChat',
        href: '/dashboard/ops-chat',
        icon: MessageSquare,
    },
    {
        title: 'Supply Chain',
        href: '/dashboard/supply-chain',
        icon: Truck,
    },
    {
        title: 'Inventory',
        href: '/dashboard/inventory',
        icon: Package,
    },
];
