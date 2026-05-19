import { PulseBar } from "@/components/pulse-bar";
import { ActivityFeed } from "@/components/activity-feed";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Box } from "lucide-react";
import Link from "next/link"; // Correct import for Link

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      {/* 1. Pulse Bar */}
      <section>
        <PulseBar />
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* 2. Main Action Area / Quick Stats */}
        <Card className="col-span-1 md:col-span-2 bg-card border-none shadow-none ring-1 ring-white/5">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Quick Actions</CardTitle>
            <CardDescription>Manage your supply chain instantly.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
             <div className="rounded-2xl border border-white/5 bg-white/5 p-6 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all cursor-pointer group backdrop-blur-sm">
                <div className="flex items-center gap-4 mb-3">
                    <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                        <Box className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-white">New Inventory Scan</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">Upload delivery notes or take a photo to automatically update stock levels.</p>
                <Link href="/dashboard/ops-chat">
                     <Button size="sm" className="w-full bg-secondary/50 hover:bg-emerald-600 hover:text-white text-muted-foreground border-none shadow-none transition-colors">Go to OpsChat <ArrowRight className="ml-2 h-3 w-3" /></Button>
                </Link>
             </div>
             
             <div className="rounded-2xl border border-white/5 bg-white/5 p-6 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all cursor-pointer group backdrop-blur-sm">
                <div className="flex items-center gap-4 mb-3">
                    <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                        <Box className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-white">Pending Approvals</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">Review 3 pending invoices requiring smart contract escrow release.</p>
                <Link href="/dashboard/supply-chain">
                     <Button size="sm" className="w-full bg-secondary/50 hover:bg-blue-600 hover:text-white text-muted-foreground border-none shadow-none transition-colors">View Orders <ArrowRight className="ml-2 h-3 w-3" /></Button>
                </Link>
             </div>
          </CardContent>
        </Card>

        {/* 3. Activity Feed */}
        <ActivityFeed />
      </div>
      
      {/* 4. Map Placeholder or Graph */}
      <Card className="w-full bg-card border-none ring-1 ring-white/5 min-h-[300px] flex items-center justify-center relative overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50 z-10"></div>
         {/* Grid Pattern Background */}
         <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#3f3f46 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
         
         <div className="text-center space-y-3 z-20">
            <div className="h-16 w-16 mx-auto rounded-full bg-secondary flex items-center justify-center border border-white/10">
                <Box className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-white text-lg font-medium">Live Supply Chain Map</h3>
         </div>
      </Card>
    </div>
  );
}