"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, DollarSign, MessageSquare, Package, Truck, Users } from "lucide-react";
import Link from "next/link";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function ManufacturerHome() {
    const [stats, setStats] = useState({
        role: 'supplier',
        inventoryCount: 0,
        lowStockCount: 0,
        activeOrdersCount: 0,
        financialTotal: 0,
        activePartners: 0,
        recentOrders: []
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

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white">Distributor Dashboard</h2>
                    <p className="text-neutral-400">Welcome back, Partner.</p>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    Generate Report
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* 1. Revenue */}
                <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-neutral-400 group-hover:text-neutral-300 transition-colors">Total Revenue</CardTitle>
                        <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                            <DollarSign className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white mb-1">₹{stats.financialTotal.toLocaleString()}</div>
                        <p className="text-xs text-emerald-500 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full w-fit border border-emerald-500/20">Real-time Inflow</p>
                    </CardContent>
                </Card>

                {/* 2. Active Orders */}
                <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-neutral-400 group-hover:text-neutral-300 transition-colors">Active Orders</CardTitle>
                        <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                            <Package className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white mb-1">{stats.activeOrdersCount}</div>
                        <p className="text-xs text-neutral-500">Processing</p>
                    </CardContent>
                </Card>

                {/* 3. Pending Shipments (Using filtered active orders logic or placeholder if distinct) */}
                {/* For now, mapping same active count or could implement distinct 'Pending' count later */}
                <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-neutral-400 group-hover:text-neutral-300 transition-colors">Pending Shipments</CardTitle>
                        <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform">
                            <Truck className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white mb-1">{stats.activeOrdersCount}</div>
                        <p className="text-xs text-neutral-500">Scheduled</p>
                    </CardContent>
                </Card>

                {/* 4. Active Retailers */}
                <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 relative overflow-hidden group backdrop-blur-sm hover:bg-white/10 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-neutral-400 group-hover:text-neutral-300 transition-colors">Active Retailers</CardTitle>
                        <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                            <Users className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white mb-1">{stats.activePartners}</div>
                        <p className="text-xs text-emerald-500 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full w-fit border border-emerald-500/20">Connected Partners</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Orders Section */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="col-span-2 border-white/5 bg-white/5 ring-1 ring-white/10 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="text-white">Recent Incoming Orders</CardTitle>
                        <CardDescription>Requests from retailers requiring approval.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.recentOrders.length === 0 ? (
                                <p className="text-neutral-500 text-sm">No recent orders found.</p>
                            ) : (
                                stats.recentOrders.map((order: any, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-colors cursor-pointer group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold text-xs ring-1 ring-blue-500/20 group-hover:scale-110 transition-transform">PO</div>
                                            <div>
                                                <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                                                    {order.shopkeeper?.name || "Unknown Retailer"}
                                                </p>
                                                <p className="text-xs text-neutral-400">Order #{order._id.slice(-6)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="font-mono text-white text-sm">₹{order.amount}</span>
                                            <Badge variant="outline" className={`
                                    ${order.status === 'PENDING' ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' :
                                                    order.status === 'DISPATCHED' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' :
                                                        'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}
                                `}>
                                                {order.status}
                                            </Badge>
                                            <Button size="icon" variant="ghost" className="text-neutral-500 group-hover:text-white hover:bg-white/10 rounded-full">
                                                <ArrowUpRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )))}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card className="border-white/5 bg-white/5 ring-1 ring-white/10 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="text-white">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Link href="/manufacturer/chat">
                            <Button variant="outline" className="w-full justify-start border-white/5 bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white h-12 transition-all">
                                <MessageSquare className="mr-2 h-4 w-4 text-blue-500" /> Message Retailers
                            </Button>
                        </Link>
                        <Link href="/manufacturer/products">
                            <Button variant="outline" className="w-full justify-start border-white/5 bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white h-12 transition-all">
                                <Package className="mr-2 h-4 w-4 text-emerald-500" /> Update Inventory
                            </Button>
                        </Link>
                        <Link href="/manufacturer/orders">
                            <Button variant="secondary" className="w-full justify-start bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 h-12 transition-all">
                                <Truck className="mr-2 h-4 w-4 text-blue-500" /> Manage Shipments
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
