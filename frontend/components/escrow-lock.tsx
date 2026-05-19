"use client";

import { Lock, LockOpen, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface EscrowLockProps {
  step: 'pending' | 'locked' | 'paid';
}

export function EscrowLock({ step }: EscrowLockProps) {
  return (
    <div className="flex flex-col items-center justify-center p-6 gap-4">
      <div className="relative">
        <div className={cn(
            "h-24 w-24 rounded-full flex items-center justify-center border-4 transition-all duration-500 shadow-2xl",
            step === 'pending' ? "border-muted bg-secondary text-muted-foreground" : 
            step === 'locked' ? "border-amber-500 bg-amber-500/10 text-amber-500 shadow-amber-500/20" : 
            "border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-emerald-500/20"
        )}>
            {step === 'pending' && <LockOpen className="h-10 w-10" />}
            {step === 'locked' && <Lock className="h-10 w-10 animate-pulse" />}
            {step === 'paid' && <LockOpen className="h-10 w-10" />}
        </div>
         {step === 'paid' && (
            <div className="absolute -bottom-2 -right-2 bg-background rounded-full p-1 ring-4 ring-background">
                <CheckCircle className="h-8 w-8 text-emerald-500 fill-emerald-500/20" />
            </div>
         )}
      </div>
      
      <div className="text-center space-y-1">
        <h3 className={cn(
            "text-lg font-bold uppercase tracking-wider",
            step === 'pending' ? "text-muted-foreground" : 
            step === 'locked' ? "text-amber-500" : 
            "text-emerald-500"
        )}>
            {step === 'pending' ? "Escrow Pending" : 
             step === 'locked' ? "Funds Locked" : 
             "Funds Released"}
        </h3>
        <p className="text-xs text-muted-foreground">
            {step === 'pending' ? "Waiting for contract initialization..." : 
             step === 'locked' ? "Smart contract holds funds securely." : 
             "Payment verifying on blockchain."}
        </p>
      </div>
    </div>
  )
}
