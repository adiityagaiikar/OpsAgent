"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Box, Truck, Check, Clock, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ManufacturerOrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch Orders
    const fetchOrders = async () => {
        try {
            const data = await api.getOrders();
            // Transform backend data to UI format
            const formatted = data.map((order: any) => ({
                id: order.orderId,
                client: "Client " + order.shopkeeper.substring(0, 6) + "...", // Truncate ID if no name
                item: order.details?.items?.[0]?.name || "Mixed Items", // Fallback
                amount: `₹${order.amount}`,
                status: order.status === "PENDING" ? "Escrow Locked" :
                    order.status === "DISPATCHED" ? "Dispatched" :
                        order.status === "DELIVERED" ? "Verification Pending" : order.status,
                date: new Date(order.createdAt).toLocaleDateString()
            }));
            setOrders(formatted);
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleDispatch = async (id: string) => {
        try {
            // Call Backend API
            await api.dispatchOrder(id, `TRK-${Date.now()}`); // Generate dummy tracking ID for now

            // Optimistic Update
            setOrders(prev => prev.map(o =>
                o.id === id ? { ...o, status: "Dispatched" } : o
            ));

            // Re-fetch to ensure sync
            fetchOrders();

        } catch (error) {
            console.error("Dispatch failed:", error);
            // Optionally show toast error here
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "Escrow Locked": return <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse">Ready to Ship</Badge>;
            case "Dispatched": return <Badge variant="secondary" className="bg-purple-500/10 text-purple-400 border-purple-500/20">In Transit</Badge>;
            case "Verification Pending": return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">Delivered</Badge>;
            case "Completed": return <Badge variant="default" className="bg-green-500 text-white">Paid</Badge>;
            default: return <Badge variant="outline" className="text-neutral-500">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">Incoming Orders</h2>
                    <p className="text-neutral-400">Manage fulfillment and track shipments.</p>
                </div>
            </div>

            <Card className="bg-[#0A0A0A] border-white/5">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/5 hover:bg-transparent">
                                <TableHead className="text-neutral-500">Order ID</TableHead>
                                <TableHead className="text-neutral-500">Client</TableHead>
                                <TableHead className="text-neutral-500">Items</TableHead>
                                <TableHead className="text-neutral-500">Amount</TableHead>
                                <TableHead className="text-neutral-500">Status</TableHead>
                                <TableHead className="text-right text-neutral-500">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => (
                                <TableRow key={order.id} className="border-white/5 hover:bg-white/5 group">
                                    <TableCell className="font-medium text-white">{order.id}</TableCell>
                                    <TableCell className="text-neutral-300">{order.client}</TableCell>
                                    <TableCell className="text-neutral-400">{order.item}</TableCell>
                                    <TableCell className="font-mono text-neutral-300">{order.amount}</TableCell>
                                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                                    <TableCell className="text-right">
                                        {order.status === "Escrow Locked" ? (
                                            <Button
                                                size="sm"
                                                onClick={() => handleDispatch(order.id)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white shadow-[0_0_15px_-3px_rgba(37,99,235,0.4)]"
                                            >
                                                <Truck className="mr-2 h-3 w-3" /> Dispatch
                                            </Button>
                                        ) : order.status === "Dispatched" ? (
                                            <div className="text-xs text-neutral-500 flex items-center justify-end gap-1">
                                                <Clock className="h-3 w-3" /> En Route
                                            </div>
                                        ) : (
                                            <Button size="sm" variant="ghost" className="text-neutral-500">View Details</Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-[#0A0A0A] border-white/5">
                    <CardHeader>
                        <CardTitle className="text-white text-md">Escrow Releases</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-green-500/10 text-green-500">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">Payment Released</p>
                                        <p className="text-xs text-neutral-500">PO-2025-099 • 1.2 ETH</p>
                                    </div>
                                </div>
                                <span className="text-xs text-neutral-400">2 mins ago</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
