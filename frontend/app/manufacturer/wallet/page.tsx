"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  CheckCircle,
  Clock,
  ShieldCheck,
  Copy,
  ExternalLink,
} from "lucide-react";

const transactions = [
  { id: "0xab12...f34c", type: "Received", label: "PO-2025-112 Released", amount: "+₹45,000", eth: "+1.8 ETH", time: "2 mins ago", status: "Confirmed", color: "emerald" },
  { id: "0xcd34...a90e", type: "Locked", label: "PO-2025-111 Escrow Lock", amount: "₹28,000", eth: "1.1 ETH", time: "1 hour ago", status: "Pending", color: "blue" },
  { id: "0xef56...b12d", type: "Received", label: "PO-2025-108 Released", amount: "+₹62,500", eth: "+2.5 ETH", time: "Yesterday", status: "Confirmed", color: "emerald" },
  { id: "0x1a2b...c34d", type: "Locked", label: "PO-2025-105 Escrow Lock", amount: "₹18,000", eth: "0.7 ETH", time: "2 days ago", status: "Confirmed", color: "emerald" },
  { id: "0x5e6f...d78e", type: "Received", label: "PO-2025-099 Released", amount: "+₹33,200", eth: "+1.3 ETH", time: "3 days ago", status: "Confirmed", color: "emerald" },
];

const escrowOrders = [
  { orderId: "PO-2025-113", buyer: "Retail Chain Co.", amount: "₹52,000", eth: "2.1 ETH", locked: "1 day ago", status: "Awaiting Dispatch" },
  { orderId: "PO-2025-111", buyer: "Metro Stores Pvt.", amount: "₹28,000", eth: "1.1 ETH", locked: "1 hour ago", status: "Dispatched" },
];

export default function WalletPage() {
  const [copied, setCopied] = useState(false);
  const walletAddress = "0x3eceA...ba67F";

  const handleCopy = () => {
    navigator.clipboard.writeText("0x3eceAba67F");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Wallet & Escrow</h2>
        <p className="text-neutral-400">On-chain payment tracking and escrow management.</p>
      </div>

      {/* Main Balance + Wallet Info */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Balance Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-2">
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-900/30 to-purple-900/20 ring-1 ring-blue-500/10 overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.15),_transparent_60%)] pointer-events-none" />
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 ring-1 ring-blue-500/30">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Connected Wallet</p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-mono text-white">{walletAddress}</p>
                    <button onClick={handleCopy} className="text-neutral-500 hover:text-blue-400 transition-colors">
                      {copied ? <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <a href={`https://sepolia.etherscan.io/`} target="_blank" rel="noreferrer" className="text-neutral-500 hover:text-blue-400 transition-colors">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-end gap-4 mb-4">
                <div>
                  <p className="text-xs text-neutral-500 mb-1">Total Balance</p>
                  <p className="text-4xl font-bold text-white">₹1,63,700</p>
                  <p className="text-sm text-blue-400 font-mono mt-1">6.5 ETH</p>
                </div>
                <Badge variant="outline" className="mb-1.5 text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                  Sepolia Testnet
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/5">
                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-xs text-neutral-500 mb-1">In Escrow (Locked)</p>
                  <p className="text-white font-bold">₹80,000</p>
                  <p className="text-xs text-blue-400 font-mono">3.2 ETH</p>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <p className="text-xs text-neutral-500 mb-1">Available Balance</p>
                  <p className="text-white font-bold">₹83,700</p>
                  <p className="text-xs text-emerald-400 font-mono">3.3 ETH</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <div className="space-y-4">
          {[
            { label: "Orders Completed", value: "24", sub: "All time", icon: CheckCircle, color: "emerald" },
            { label: "Escrow Active", value: "2", sub: "Pending release", icon: Lock, color: "blue" },
            { label: "Avg Release Time", value: "4.2h", sub: "After delivery", icon: Clock, color: "purple" },
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <Card key={label} className="border-white/5 bg-white/5 ring-1 ring-white/10 hover:bg-white/10 transition-colors group">
              <CardContent className="flex items-center gap-4 p-4">
                <div className={`h-9 w-9 rounded-xl bg-${color}-500/10 flex items-center justify-center text-${color}-400 ring-1 ring-${color}-500/20 group-hover:scale-110 transition-transform flex-shrink-0`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-white font-bold text-lg leading-none">{value}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{label}</p>
                  <p className="text-xs text-neutral-600">{sub}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Active Escrows */}
      <Card className="border-white/5 bg-white/5 ring-1 ring-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            Active Escrow Locks
          </CardTitle>
          <CardDescription>Funds locked by smart contract — released upon delivery confirmation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {escrowOrders.map((order, i) => (
            <motion.div
              key={order.orderId}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-4 rounded-xl border border-blue-500/10 bg-blue-500/5 hover:bg-blue-500/10 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 ring-1 ring-blue-500/20 group-hover:scale-110 transition-transform">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{order.orderId}</p>
                  <p className="text-xs text-neutral-400">{order.buyer} · Locked {order.locked}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{order.amount}</p>
                  <p className="text-xs font-mono text-blue-400">{order.eth}</p>
                </div>
                <Badge variant="outline" className={
                  order.status === "Dispatched"
                    ? "text-yellow-400 border-yellow-500/30 bg-yellow-500/10"
                    : "text-blue-400 border-blue-500/30 bg-blue-500/10"
                }>
                  {order.status}
                </Badge>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card className="border-white/5 bg-white/5 ring-1 ring-white/10">
        <CardHeader>
          <CardTitle className="text-white">Transaction History</CardTitle>
          <CardDescription>All on-chain escrow events for your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {transactions.map((tx, i) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-full flex items-center justify-center ring-1 ${
                  tx.type === "Received"
                    ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20"
                    : "bg-blue-500/10 text-blue-400 ring-blue-500/20"
                } group-hover:scale-110 transition-transform`}>
                  {tx.type === "Received" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{tx.label}</p>
                  <p className="text-xs text-neutral-500 font-mono">{tx.id} · {tx.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className={`text-sm font-bold ${tx.type === "Received" ? "text-emerald-400" : "text-neutral-300"}`}>{tx.amount}</p>
                  <p className="text-xs font-mono text-neutral-500">{tx.eth}</p>
                </div>
                <Badge variant="outline" className={
                  tx.status === "Confirmed"
                    ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                    : "text-yellow-400 border-yellow-500/30 bg-yellow-500/10 animate-pulse"
                }>
                  {tx.status}
                </Badge>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
