"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, Package, Users, Box } from "lucide-react";
import { api } from "@/lib/api";

export function PulseBar() {
  const [stats, setStats] = useState({
    role: 'shopkeeper', // default
    inventoryCount: 0,
    lowStockCount: 0,
    activeOrdersCount: 0,
    financialTotal: 0,
    activePartners: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };
    fetchStats();
  }, []);

  const isSupplier = stats.role === 'supplier';

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* 1. Revenue (Supplier) vs Spent (Retailer) */}
      <Card className={`border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors`}>
        <CardContent className="p-6">
          <div className={`h-12 w-12 rounded-2xl ${isSupplier ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            {isSupplier ? <DollarSign className="h-6 w-6" /> : <Box className="h-6 w-6" />}
          </div>
          <p className="text-sm font-medium text-muted-foreground group-hover:text-neutral-300 transition-colors">
            {isSupplier ? 'Total Revenue' : 'Total Spent'}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">₹{stats.financialTotal.toLocaleString()}</h3>
            <span className={`rounded-full ${isSupplier ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'} px-2.5 py-0.5 text-xs font-medium border`}>
              {isSupplier ? 'Inflow' : 'Outflow'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 2. Active Orders - Blue */}
      <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
        <CardContent className="p-6">
          <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 text-blue-500 group-hover:scale-110 transition-transform">
            <Package className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground group-hover:text-neutral-300 transition-colors">Active Orders</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">{stats.activeOrdersCount}</h3>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-500 border border-blue-500/20">
              Processing
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 3. Low Stock Alerts - Violet */}
      <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
        <CardContent className="p-6">
          <div className="h-12 w-12 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-4 text-violet-500 group-hover:scale-110 transition-transform">
            <Users className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground group-hover:text-neutral-300 transition-colors">Low Stock Alerts</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">{stats.lowStockCount}</h3>
            <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-500 border border-violet-500/20">
              Use ML
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 4. Total Products - Amber */}
      <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
        <CardContent className="p-6">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4 text-amber-500 group-hover:scale-110 transition-transform">
            <Box className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground group-hover:text-neutral-300 transition-colors">Total Products</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">{stats.inventoryCount}</h3>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-500 border border-amber-500/20">
              In Stock
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
