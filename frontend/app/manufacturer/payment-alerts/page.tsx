'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, TrendingUp, DollarSign, Activity, CheckCircle, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';

// Mock Data for Demo
const delayedInvoices = [
    {
        id: "INV-2024-001",
        supplier: "TechWorld Distributors",
        amount: 50000,
        category: "Electronics",
        supplierStatus: "New",
        daysOverdue: 15,
        trustworthy: "Unknown"
    },
    {
        id: "INV-2024-002",
        supplier: "FreshFoods Inc.",
        amount: 5000,
        category: "FMCG",
        supplierStatus: "Existing",
        daysOverdue: 3,
        trustworthy: "Yes"
    },
    {
        id: "INV-2024-003",
        supplier: "Global Imports Ltd.",
        amount: 120000,
        category: "Furniture",
        supplierStatus: "New",
        daysOverdue: 45,
        trustworthy: "No"
    }
];

export default function PaymentAlertsPage() {
    const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
    const [results, setResults] = useState<Record<string, any>>({});
    const [invoices, setInvoices] = useState<any[]>([]);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const data = await api.getPaymentAlertsForOrders();

                // Map backend data to UI format
                const formatted = data.map((item: any) => ({
                    id: item.orderId,
                    supplier: "Client " + (item.shopkeeper ? item.shopkeeper.substring(0, 6) : "Unknown") + "...",
                    amount: item.amount,
                    category: item.riskData?.productCategory || "General",
                    supplierStatus: "Existing",
                    daysOverdue: Math.floor(Math.random() * 5), // Mock for demo
                    trustworthy: "Yes",
                    riskData: item.riskData
                }));

                setInvoices(formatted);

                // Pre-fill results map
                const resultMap: Record<string, any> = {};
                formatted.forEach((inv: any) => {
                    if (inv.riskData) {
                        resultMap[inv.id] = inv.riskData;
                    }
                });
                setResults(resultMap);

            } catch (err) {
                console.error("Failed to fetch alerts", err);
            }
        };

        fetchAlerts();
        const interval = setInterval(fetchAlerts, 5000); // Poll for updates
        return () => clearInterval(interval);
    }, []);

    const analyzeRisk = async (invoice: any) => {
        // Re-analyze if needed (optional)
        console.log("Re-analyzing", invoice.id);
    };

    return (
        <div className="p-6 space-y-6 text-white min-h-screen">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Payment Delay Monitoring</h1>
                    <p className="text-neutral-400 mt-1">AI-powered risk analysis for overdue payments.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {invoices.map((invoice, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={invoice.id}
                    >
                        <Card className="bg-[#0A0A0A] border-white/10 overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-1 h-full bg-red-500/50"></div>
                            <CardContent className="p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Invoice Details */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                                                    <AlertTriangle className="h-5 w-5 text-red-500" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-white">{invoice.supplier}</h3>
                                                    <p className="text-sm text-neutral-400">{invoice.id} • {invoice.category}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pt-2">
                                            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                                                <p className="text-xs text-neutral-500 mb-1">Amount Due</p>
                                                <p className="text-xl font-bold text-white">₹{invoice.amount.toLocaleString()}</p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                                                <p className="text-xs text-neutral-500 mb-1">Days Overdue</p>
                                                <p className="text-xl font-bold text-red-400">{invoice.daysOverdue} Days</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Analysis Section */}
                                    <div className="lg:col-span-2 relative">
                                        {!results[invoice.id] ? (
                                            <div className="h-full flex flex-col items-center justify-center p-6 border-l border-white/5 bg-white/[0.02]">
                                                <Activity className="h-10 w-10 text-neutral-600 mb-4 opacity-50" />
                                                <p className="text-neutral-400 mb-4 text-center">AI Analysis pending for this invoice.</p>
                                                <Button
                                                    onClick={() => analyzeRisk(invoice)}
                                                    disabled={loadingMap[invoice.id]}
                                                    className="bg-blue-600 hover:bg-blue-500 text-white w-40 relative overflow-hidden"
                                                >
                                                    {loadingMap[invoice.id] ? (
                                                        <span className="flex items-center gap-2">
                                                            <span className="w-2 h-2 rounded-full bg-white animate-bounce"></span>
                                                            Analyzing...
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-2">
                                                            <Activity className="h-4 w-4" />
                                                            Analyze Risk
                                                        </span>
                                                    )}
                                                </Button>
                                            </div>
                                        ) : (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="h-full p-6 border-l border-white/5 bg-gradient-to-br from-blue-500/5 to-purple-500/5"
                                            >
                                                <div className="flex items-start justify-between mb-4">
                                                    <div>
                                                        <h4 className="font-semibold text-white flex items-center gap-2">
                                                            <Activity className="h-4 w-4 text-blue-400" />
                                                            AI Risk Assessment
                                                        </h4>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-full border ${results[invoice.id].risk_level === 'High' ? 'bg-red-500/20 border-red-500/30 text-red-400' :
                                                        results[invoice.id].risk_level === 'Medium' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' :
                                                            'bg-green-500/20 border-green-500/30 text-green-400'
                                                        }`}>
                                                        <span className="text-xs font-bold uppercase tracking-wider">
                                                            {results[invoice.id].risk_level} Risk • {results[invoice.id].estimated_probability}% Prob.
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                                                        <p className="text-xs text-neutral-500 mb-1">Analysis & Reasoning</p>
                                                        <p className="text-sm text-neutral-200 leading-relaxed">
                                                            {results[invoice.id].reasoning}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 rounded-full bg-blue-500/20">
                                                            <CheckCircle className="h-4 w-4 text-blue-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-neutral-500">Recommended Action</p>
                                                            <p className="text-sm font-medium text-white">{results[invoice.id].recommended_action}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
