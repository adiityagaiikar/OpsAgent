"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { X, Hexagon, Warehouse, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarItem {
    title: string;
    href: string;
    icon: any;
}

interface MobileSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    items: SidebarItem[];
    type: "dashboard" | "manufacturer";
    user?: {
        name: string;
        role: string;
    };
}

export function MobileSidebar({ isOpen, onClose, items, type, user }: MobileSidebarProps) {
    const pathname = usePathname();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                    />

                    {/* Sidebar */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed top-0 left-0 bottom-0 w-[280px] bg-[#050505] border-r border-white/10 z-50 md:hidden flex flex-col p-4 shadow-2xl"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-8 px-2">
                            <div className="flex items-center gap-3">
                                {type === "dashboard" ? (
                                    <div className="h-8 w-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_15px_-3px_rgba(37,99,235,0.4)]">
                                        <Hexagon className="h-5 w-5 text-white fill-current" />
                                    </div>
                                ) : (
                                    <div className="h-8 w-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_15px_-3px_rgba(37,99,235,0.4)]">
                                        <Warehouse className="h-5 w-5 text-white fill-current" />
                                    </div>
                                )}
                                <div>
                                    <span className="text-lg font-bold tracking-tight text-white block leading-none">
                                        {type === "dashboard" ? "OpsAgent" : "AgriCorp"}
                                    </span>
                                    {type === "manufacturer" && (
                                        <span className="text-[10px] text-blue-500 font-medium uppercase tracking-wider">Distributor Portal</span>
                                    )}
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="text-neutral-400 hover:text-white">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Navigation */}
                        <div className="flex-1 space-y-1 overflow-y-auto">
                            {items.map((item, index) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={index}
                                        href={item.href}
                                        onClick={onClose}
                                        className={cn(
                                            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                                            isActive
                                                ? "text-white bg-white/5 border border-white/5"
                                                : "text-neutral-400 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <item.icon className={cn("h-5 w-5 transition-colors", isActive ? "text-blue-500" : "text-neutral-500 group-hover:text-neutral-300")} />
                                        <span>{item.title}</span>
                                    </Link>
                                )
                            })}
                        </div>

                        {/* Footer */}
                        <div className="mt-auto pt-6 border-t border-white/10">
                            <div className="flex items-center gap-3 px-2 p-2 rounded-xl bg-white/5 border border-white/5">
                                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border border-white/10 shadow-lg"></div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm font-medium truncate text-neutral-200">
                                        {user?.name || "User"}
                                    </p>
                                    <p className="text-xs text-neutral-500 truncate">
                                        {user?.role || "Account"}
                                    </p>
                                </div>
                                <Settings className="h-4 w-4 text-neutral-500" />
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
