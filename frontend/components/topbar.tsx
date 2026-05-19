'use client';
import { Button } from "@/components/ui/button";
import { Wallet, Bell, Search, Menu } from "lucide-react";

interface TopbarProps {
    onMenuClick?: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
    return (
        <header className="flex h-16 items-center gap-4 px-6 justify-between md:justify-end bg-black/50 backdrop-blur-sm sticky top-0 z-10">

            {/* Mobile Menu Trigger */}
            <Button variant="ghost" size="icon" className="md:hidden text-neutral-400 hover:text-white" onClick={onMenuClick}>
                <Menu className="h-6 w-6" />
            </Button>


            <div className="flex items-center gap-3">
                <div className="relative hidden md:block mr-4">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="h-10 w-64 rounded-full bg-secondary border-none pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all"
                    />
                </div>

                <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-white rounded-full bg-secondary/50 hover:bg-secondary">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-amber-500"></span>
                </Button>
                <Button className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-lg shadow-emerald-500/20">
                    <Wallet className="h-4 w-4 mr-2" />
                    Connect Wallet
                </Button>
            </div>
        </header>
    )
}
