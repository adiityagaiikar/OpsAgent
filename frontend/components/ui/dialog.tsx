import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// ... (previous imports)

interface DialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!open || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                onClick={() => onOpenChange?.(false)}
            />
            {/* Content Container */}
            <div className="relative z-[9999] w-full pointer-events-none">
                {/* Pointer events none on container, auto on children to allow clicking through specific areas if needed, 
                   but usually for modal centering. Actually, standard dialog content should have pointer-events-auto */}
                <div className="pointer-events-auto">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}

export function DialogContent({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <div className={cn("relative mx-auto w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg", className)}>
            {children}
        </div>
    );
}

export function DialogHeader({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left mb-4", className)}>
            {children}
        </div>
    );
}

export function DialogTitle({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <h3 className={cn("text-lg font-semibold leading-none tracking-tight", className)}>
            {children}
        </h3>
    );
}

export function DialogDescription({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <p className={cn("text-sm text-muted-foreground", className)}>
            {children}
        </p>
    );
}

export function DialogFooter({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 mt-6", className)}>
            {children}
        </div>
    );
}
