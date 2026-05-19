"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfidenceMeterProps {
  confidence?: number;
  isAnalyzing?: boolean;
}

export function ConfidenceMeter({ confidence = 0, isAnalyzing = false }: ConfidenceMeterProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isAnalyzing) {
        // Simulate analysis progress
      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
      }, 200);
      return () => clearInterval(interval);
    } else {
        setProgress(confidence);
    }
  }, [confidence, isAnalyzing]);

  return (
    <Card className="w-full bg-black/40 border-emerald-500/20 overflow-hidden relative ring-1 ring-emerald-500/10">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50"></div>
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className={cn("h-5 w-5", isAnalyzing ? "text-amber-500 animate-pulse" : "text-emerald-500")} />
            <span className="font-semibold text-lg text-white">AI Vision Analysis</span>
          </div>
          <span className="text-2xl font-bold text-emerald-500">{Math.round(progress)}%</span>
        </div>
        
        <div className="relative h-4 w-full bg-secondary rounded-full overflow-hidden">
            <div 
                className="h-full bg-emerald-500 transition-all duration-500 ease-out shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                style={{ width: `${progress}%` }}
            ></div>
             {/* Scanline effect */}
             <div className="absolute top-0 bottom-0 left-0 w-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite] -translate-x-full"></div>
        </div>

        <div className="mt-4 flex items-center justify-center">
            {isAnalyzing ? (
                <div className="flex items-center gap-2 text-amber-500 text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing image features...</span>
                </div>
            ) : confidence > 0 ? (
                 <div className="flex items-center gap-2 text-emerald-500 text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Verified with Smart Contract</span>
                </div>
            ) : (
                <div className="text-muted-foreground text-sm">Waiting for upload...</div>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
