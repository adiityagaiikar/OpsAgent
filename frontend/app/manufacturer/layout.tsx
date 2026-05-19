"use client";

import { useState } from "react";
import { ManufacturerSidebar } from "@/components/manufacturer-sidebar";
import { Topbar } from "@/components/topbar";
import { MobileSidebar } from "@/components/mobile-sidebar";
import { manufacturerItems } from "@/lib/navigation";

export default function ManufacturerLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
            <div className="hidden bg-muted/40 md:block">
                <ManufacturerSidebar />
            </div>

            <MobileSidebar
                isOpen={isMobileMenuOpen}
                onClose={() => setIsMobileMenuOpen(false)}
                items={manufacturerItems}
                type="manufacturer"
                user={{ name: "John Supplier", role: "AgriCorp Ltd." }}
            />

            <div className="flex flex-col">
                <Topbar onMenuClick={() => setIsMobileMenuOpen(true)} />
                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-black/50">
                    {children}
                </main>
            </div>
        </div>
    );
}
