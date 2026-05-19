'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    MessageSquare,
    Package,
    Truck,
    Warehouse,
    Wallet,
    Settings,
    LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';

import { manufacturerItems } from '@/lib/navigation';

const sidebarItems = manufacturerItems;

export function ManufacturerSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState({ name: "John Supplier", role: "AgriCorp Ltd." });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                setUser({
                    name: parsed.name || "John Supplier",
                    role: parsed.role === "supplier" ? "Manufacturer • Pro" : "AgriCorp Ltd."
                });
            } catch (e) {
                console.error("Failed to parse user data", e);
            }
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/");
    };

    return (
        <div className="flex h-screen w-64 flex-col bg-[#050505] text-white px-4 py-6 relative overflow-hidden">

            {/* Background Noise/Gradient */}
            <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />

            {/* Brand */}
            <div className="flex items-center gap-3 px-2 mb-10 relative z-10">
                <div className="h-8 w-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_15px_-3px_rgba(37,99,235,0.4)]">
                    <Warehouse className="h-5 w-5 text-white fill-current" />
                </div>
                <div>
                    <span className="text-xl font-bold tracking-tight block leading-none">AgriCorp</span>
                    <span className="text-[10px] text-blue-500 font-medium uppercase tracking-wider">Distributor Portal</span>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 space-y-1 relative z-10">
                {sidebarItems.map((item, index) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={index}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                                isActive
                                    ? "text-white"
                                    : "text-neutral-400 hover:text-white"
                            )}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active-manufacturer"
                                    className="absolute inset-0 bg-white/5 border border-white/5 rounded-xl"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}

                            <item.icon className={cn("h-5 w-5 relative z-10 transition-colors", isActive ? "text-blue-500" : "text-neutral-500 group-hover:text-neutral-300")} />
                            <span className="relative z-10">{item.title}</span>
                        </Link>
                    )
                })}
            </div>

            {/* User Profile / Footer */}
            <div className="mt-auto pt-6 border-t border-white/10 relative z-10">
                <div className="flex items-center gap-3 px-2 p-2 rounded-xl hover:bg-white/5 transition-colors group">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 border border-white/10 shadow-lg"></div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate text-neutral-200 group-hover:text-white transition-colors">{user.name}</p>
                        <p className="text-xs text-neutral-500 truncate group-hover:text-neutral-400 transition-colors">{user.role}</p>
                    </div>
                    <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-500 hover:text-white transition-colors">
                            <Settings className="h-4 w-4" />
                        </button>
                        <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-colors" title="Logout">
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
