"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, FileText, CheckCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Message {
    _id?: string;
    id?: number;
    senderId?: string;
    receiverId?: string;
    role: "user" | "agent";
    text: string;
    type?: "text" | "request" | "invoice" | "renegotiate" | "payment_confirmed";
    data?: any;
    timestamp?: string;
}

interface Shopkeeper {
    _id: string;
    name: string;
    email: string;
    role: string;
}

export default function ManufacturerChatPage() {
    const [shopkeepers, setShopkeepers] = useState<Shopkeeper[]>([]);
    const [selectedShopkeeper, setSelectedShopkeeper] = useState<Shopkeeper | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [sentInvoiceIds, setSentInvoiceIds] = useState<Set<string>>(new Set());
    const [isEscrowLocked, setIsEscrowLocked] = useState(false);
    const [isDispatched, setIsDispatched] = useState(false);

    // Invoice Modal State
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [invoiceAmount, setInvoiceAmount] = useState("");
    const [invoiceItem, setInvoiceItem] = useState("");
    const [targetReceiverId, setTargetReceiverId] = useState<string | null>(null);

    // Dispatch Modal State
    const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
    const [courierName, setCourierName] = useState("");
    const [trackingId, setTrackingId] = useState("");
    const [dispatchTargetId, setDispatchTargetId] = useState<string | null>(null);
    const [activeRequestId, setActiveRequestId] = useState<string | null>(null);

    const scrollRef = useRef<HTMLDivElement>(null);

    // Poll for messages & Fetch Shopkeepers
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const retailers = await api.getShopkeepers();
                setShopkeepers(retailers);
                if (retailers.length > 0 && !selectedShopkeeper) {
                    setSelectedShopkeeper(retailers[0]);
                }
            } catch (e) {
                console.error("Failed to fetch shopkeepers", e);
            }
        };
        fetchInitialData();
    }, []);

    useEffect(() => {
        const fetchMessages = async () => {
            if (!selectedShopkeeper) return;
            try {
                const allMsgs = await api.getAllMessages();
                const userId = localStorage.getItem('userId');

                // Transform backend format to UI format
                const formattedMsgs = allMsgs.map((msg: any) => {
                    const isInvoice = msg.message.startsWith("INVOICE_JSON:");
                    const isRenegotiate = msg.message.startsWith("RENEGOTIATE_JSON:");
                    const isPayment = msg.message.includes("Payment Confirmed via");

                    let data = null;
                    if (isInvoice) {
                        try { data = JSON.parse(msg.message.replace("INVOICE_JSON:", "")); }
                        catch (e) { console.error("Failed to parse invoice", e); }
                    } else if (isRenegotiate) {
                        try { data = JSON.parse(msg.message.replace("RENEGOTIATE_JSON:", "")); }
                        catch (e) { console.error("Failed to parse renegotiate", e); }
                    } else if (isPayment) {
                        data = {
                            method: msg.message.match(/via (.+?)\./)?.[1] || "Unknown",
                            amount: "1.0 ETH" // Simulated for now
                        };
                    } else if (msg.message.toLowerCase().includes("requesting quote")) {
                        data = {
                            item: msg.message.match(/requesting quote for (.+?)(?: boxes)?\.?$/i)?.[1] || "Unknown Item",
                            qty: msg.message.match(/\d+/)?.[0] || "Unknown",
                            urgent: true
                        };
                    }

                    return {
                        _id: msg._id,
                        id: msg._id,
                        senderId: msg.senderId,
                        role: msg.senderId === userId ? "user" : "agent",
                        text: isInvoice ? "Invoice Sent" : isRenegotiate ? "Renegotiation Request" : isPayment ? "Payment Confirmed" : msg.message,
                        type: isInvoice ? "invoice" : isRenegotiate ? "renegotiate" : isPayment ? "payment_confirmed" : (msg.message.toLowerCase().includes("requesting quote") ? "request" : "text"),
                        data: data,
                        timestamp: msg.timestamp
                    };
                });

                // Filter messages for selected shopkeeper
                const filteredMsgs = formattedMsgs.filter((msg: any) =>
                    msg.senderId === selectedShopkeeper?._id || msg.receiverId === selectedShopkeeper?._id
                );

                setMessages(filteredMsgs);
            } catch (err) {
                console.log("Polling error", err);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [selectedShopkeeper]);

    // Scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }

        // Check if payment is confirmed
        const hasPayment = messages.some(m => m.type === "payment_confirmed");
        setIsEscrowLocked(hasPayment);

        // Check if dispatched
        const hasDispatch = messages.some(m => m.text.includes("Order Dispatched!"));
        setIsDispatched(hasDispatch);
    }, [messages]);


    const handleSendMessage = async () => {
        if (!inputValue.trim() || !selectedShopkeeper) return;

        try {
            await api.sendMessage({
                receiverId: selectedShopkeeper._id,
                message: inputValue,
            });
            setInputValue("");
        } catch (e) {
            console.error(e);
        }
    };

    const openInvoiceModal = (requestMsg: Message) => {
        if (requestMsg.data?.item) {
            setInvoiceItem(requestMsg.data.item);
        }

        if (requestMsg.type === 'renegotiate' && requestMsg.data?.counterOffer) {
            setInvoiceAmount(requestMsg.data.counterOffer.replace('$', ''));
        } else {
            // Only reset if not renegotiating (or keep previous logic)
            // But usually we start fresh
            if (!invoiceAmount) setInvoiceAmount("");
        }

        // Set receiver to the 'agent' who sent the request
        setTargetReceiverId(requestMsg.senderId || null);
        setActiveRequestId(requestMsg.id ? requestMsg.id.toString() : null); // Track which request is being answered
        setIsInvoiceModalOpen(true);
    };

    const handleDeclineRenegotiate = async (senderId: string) => {
        if (!senderId) return;
        try {
            await api.sendMessage({
                receiverId: senderId,
                message: "Renegotiation declined. Original price stands.",
            });
        } catch (e) { console.error(e); }
    };

    const handleSendInvoice = async () => {
        if (!targetReceiverId || !invoiceAmount || !invoiceItem) return;

        const invoicePayload = {
            amount: `$${invoiceAmount}`,
            item: invoiceItem,
            dueDate: "Immediate"
        };

        const messageArray = `INVOICE_JSON:${JSON.stringify(invoicePayload)}`;

        try {
            await api.sendMessage({
                receiverId: targetReceiverId,
                message: messageArray,
                orderId: `INV-${Date.now()}`
            });
            setIsInvoiceModalOpen(false);
            setInvoiceAmount("");
            if (activeRequestId) {
                setSentInvoiceIds(prev => new Set(prev).add(activeRequestId));
            }
        } catch (err) {
            console.error("Failed to send invoice", err);
        }
    };

    const handleDispatchOrder = (targetUserId: string) => {
        setDispatchTargetId(targetUserId);
        setCourierName("");
        setTrackingId("");
        setIsDispatchModalOpen(true);
    };

    const confirmDispatch = async () => {
        if (!dispatchTargetId || !courierName || !trackingId) return;

        try {
            // 1. Send Dispatch Confirmation
            await api.sendMessage({
                receiverId: dispatchTargetId,
                message: `Order Dispatched! via ${courierName}. Tracking ID: ${trackingId}`,
            });

            // 2. Simulate System Release Message (Mocking Smart Contract Event)
            setTimeout(async () => {
                const mockTxHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join("");
                await api.sendMessage({
                    receiverId: dispatchTargetId, // Send to self effectively or system log
                    message: `SYSTEM: Smart Contract Release - 10% Funds (0.1 ETH) transferred to Manufacturer. Tx Hash: ${mockTxHash}`,
                });
            }, 2000);

            setIsDispatchModalOpen(false);

        } catch (e) {
            console.error("Dispatch failed", e);
        }
    };


    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-100px)]">
            {/* Retailer List Sidebar */}
            <Card className="lg:col-span-1 bg-[#0A0A0A] border-white/5 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/5">
                    <h3 className="font-semibold text-white">Retailers</h3>
                    <p className="text-xs text-neutral-400">Select a shop to chat</p>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-2 space-y-1">
                        {shopkeepers.map((shop) => (
                            <button
                                key={shop._id}
                                onClick={() => setSelectedShopkeeper(shop)}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${selectedShopkeeper?._id === shop._id
                                    ? "bg-blue-600/10 border border-blue-600/20"
                                    : "hover:bg-white/5 border border-transparent"
                                    }`}
                            >
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold ${selectedShopkeeper?._id === shop._id
                                    ? "bg-blue-600 text-white"
                                    : "bg-neutral-800 text-neutral-400"
                                    }`}>
                                    {shop.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="text-left">
                                    <p className={`text-sm font-medium ${selectedShopkeeper?._id === shop._id ? "text-blue-400" : "text-white"
                                        }`}>
                                        {shop.name}
                                    </p>
                                    <p className="text-xs text-neutral-500">Online</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </ScrollArea>
            </Card>

            {/* Chat Area */}
            <Card className="lg:col-span-2 flex flex-col h-full bg-[#0A0A0A] border-white/5 overflow-hidden">

                {/* Chat Header */}
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center font-bold">
                            {selectedShopkeeper?.name.substring(0, 2).toUpperCase() || "AS"}
                        </div>
                        <div>
                            <h3 className="font-semibold text-white">{selectedShopkeeper?.name || "Select Retailer"}</h3>
                            <p className="text-xs text-neutral-400">Retailer • Verified</p>
                        </div>
                    </div>
                    <div className="text-xs text-neutral-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Avg Response: 5m
                    </div>
                </div>

                <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                    <div className="space-y-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === "user"
                                    ? "bg-blue-600 text-white"
                                    : "bg-neutral-800 text-neutral-200"
                                    }`}>

                                    {/* REQUEST CARD (Incoming) */}
                                    {msg.type === "request" && (
                                        <div className="mb-3 p-3 bg-black/20 rounded-xl border border-white/5">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">New Request</span>
                                                {msg.data?.urgent && <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">URGENT</span>}
                                            </div>
                                            <p className="text-lg font-bold text-white">{msg.data?.item}</p>
                                            <p className="text-sm text-neutral-300">Quantity: {msg.data?.qty} Units</p>

                                            {/* Actions for Request */}
                                            {(!msg.id || !sentInvoiceIds.has(msg.id.toString())) && msg.role === "agent" && (
                                                <div className="mt-3 flex gap-2">
                                                    <Button size="sm" onClick={() => openInvoiceModal(msg)} className="bg-blue-500 hover:bg-blue-600 text-white font-medium">
                                                        Send Invoice
                                                    </Button>
                                                    <Button size="sm" variant="outline" className="border-white/10 hover:bg-white/10">
                                                        Decline
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* RENEGOTIATE CARD (Incoming) */}
                                    {msg.type === "renegotiate" && (
                                        <div className="mb-3 p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/30">
                                            <div className="flex items-center gap-2 mb-2 text-indigo-300">
                                                <Clock className="h-4 w-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Renegotiation Request</span>
                                            </div>
                                            <p className="text-sm text-neutral-300 mb-1">Item: <span className="text-white">{msg.data?.item}</span></p>
                                            <div className="flex justify-between items-center bg-black/30 p-2 rounded mb-3">
                                                <span className="text-xs text-neutral-400">Counter Offer</span>
                                                <span className="font-bold text-white text-lg">{msg.data?.counterOffer}</span>
                                            </div>

                                            {msg.role === "agent" && (
                                                <div className="flex gap-2">
                                                    <Button size="sm" onClick={() => openInvoiceModal(msg)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs h-8">
                                                        Accept
                                                    </Button>
                                                    <Button size="sm" onClick={() => handleDeclineRenegotiate(msg.senderId!)} variant="outline" className="flex-1 border-white/10 hover:bg-white/10 text-xs h-8">
                                                        Decline
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* INVOICE CARD (Outgoing) */}
                                    {msg.type === "invoice" && msg.data && (
                                        <div className="mt-3 relative overflow-hidden rounded-xl border border-white/20 bg-black/20 backdrop-blur-sm shadow-xl min-w-[250px]">
                                            <div className="p-4 space-y-3">
                                                <div className="flex items-center justify-between border-b border-dashed border-white/20 pb-3 pl-2">
                                                    <div className="flex items-center gap-2 text-white">
                                                        <FileText className="h-3.5 w-3.5" />
                                                        <span className="font-semibold text-sm">Invoice</span>
                                                    </div>
                                                    <span className="text-[10px] font-mono text-blue-100 opacity-80">#INV-2026-001</span>
                                                </div>
                                                <div className="space-y-1 py-1 pl-2 pr-1">
                                                    <div className="flex justify-between items-baseline">
                                                        <span className="text-xs text-blue-100/70">Amount</span>
                                                        <span className="font-bold text-2xl text-white tracking-tight">{msg.data.amount}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-xs pt-1">
                                                        <span className="text-blue-100/70">Item</span>
                                                        <span className="text-white font-medium text-right">{msg.data.item}</span>
                                                    </div>
                                                </div>
                                                <div className="pt-2">
                                                    {isEscrowLocked ? (
                                                        <div className="flex items-center justify-center gap-2 text-[10px] font-semibold text-green-100 bg-green-600/30 py-2 rounded-lg border border-green-500/20 shadow-sm">
                                                            <CheckCircle className="h-3 w-3" />
                                                            ESCROW LOCKED • READY TO DISPATCH
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center justify-center gap-2 text-[10px] font-semibold text-emerald-100 bg-emerald-500/30 py-2 rounded-lg border border-emerald-500/20 shadow-sm">
                                                            <div className="relative flex h-1.5 w-1.5">
                                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                                                            </div>
                                                            WAITING FOR ESCROW LOCK
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* SYSTEM MSG (Blockchain Proof) */}
                                    {msg.text.startsWith("SYSTEM:") && (
                                        <div className="mb-3 p-3 bg-neutral-900/80 rounded-xl border border-dashed border-neutral-700 font-mono text-xs">
                                            <div className="flex items-center gap-2 mb-2 text-yellow-500">
                                                <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse"></div>
                                                <span className="font-bold uppercase tracking-wider">Smart Contract Event</span>
                                            </div>
                                            <p className="text-neutral-400 mb-2">{msg.text.split("Tx Hash:")[0].replace("SYSTEM: ", "")}</p>

                                            {msg.text.includes("Tx Hash:") && (
                                                <div className="mt-2">
                                                    <div className="flex items-center justify-between bg-black p-2 rounded border border-white/5 mb-2">
                                                        <span className="text-neutral-500">Tx Hash</span>
                                                        <span className="text-blue-400 truncate max-w-[150px]">{msg.text.split("Tx Hash:")[1].trim()}</span>
                                                    </div>
                                                    <a
                                                        href={`https://sepolia.etherscan.io/tx/${msg.text.split("Tx Hash:")[1].trim()}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="block text-center w-full py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-neutral-300 hover:text-white transition-colors"
                                                    >
                                                        View on Etherscan ↗
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* TEXT */}
                                    {!msg.text.startsWith("SYSTEM:") && msg.type === 'text' && <p className="text-sm leading-relaxed">{msg.text}</p>}



                                    {msg.type === "request" && msg.id && sentInvoiceIds.has(msg.id.toString()) && msg.role === "agent" && (
                                        <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
                                            <CheckCircle className="h-3 w-3" /> Invoice Sent
                                        </div>
                                    )}

                                    {/* PAYMENT CONFIRMED CARD */}
                                    {msg.type === "payment_confirmed" && (
                                        <div className="mb-3 p-4 bg-green-900/20 rounded-xl border border-green-500/30">
                                            <div className="flex items-center gap-2 mb-2 text-green-400">
                                                <CheckCircle className="h-4 w-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">Payment Secured</span>
                                            </div>
                                            <p className="text-white font-bold text-lg mb-1">100% Funds Locked in Escrow</p>
                                            <p className="text-sm text-neutral-400 mb-4">
                                                Buyer has deposited funds via {msg.data?.method}. Dispatch order to release 10% advance.
                                            </p>

                                            {msg.role === "agent" && !isDispatched && (
                                                <Button onClick={() => handleDispatchOrder(msg.senderId!)} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold">
                                                    Dispatch Order & Claim 10%
                                                </Button>
                                            )}
                                            {isDispatched && (
                                                <div className="mt-3 p-2 bg-black/40 rounded text-center text-xs text-neutral-400">
                                                    Order Dispatched. Funds Released.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>        </div>
                        ))}
                    </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="p-4 border-t border-white/5 bg-[#050505]">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Type a message..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                            className="flex-1 bg-neutral-900 border-neutral-800 focus:ring-blue-500/50 text-white"
                        />
                        <Button onClick={handleSendMessage} size="icon" className="bg-blue-600 hover:bg-blue-700">
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Right Sidebar: Quick Details */}
            <div className="space-y-6">
                <Card className="bg-[#0A0A0A] border-white/5">
                    <CardContent className="p-6 text-center">
                        <div className="h-20 w-20 mx-auto rounded-full bg-neutral-800 flex items-center justify-center mb-4">
                            <span className="text-2xl font-bold text-neutral-500">
                                {selectedShopkeeper?.name.substring(0, 2).toUpperCase() || "AS"}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-white">{selectedShopkeeper?.name || "Retailer"}</h3>
                        <p className="text-sm text-neutral-400">Bangalore, India</p>

                        <div className="mt-6 grid grid-cols-2 gap-4 text-left">
                            <div className="p-3 rounded-lg bg-neutral-900">
                                <p className="text-xs text-neutral-500 uppercase">Total Spend</p>
                                <p className="text-lg font-bold text-white">$12,400</p>
                            </div>
                            <div className="p-3 rounded-lg bg-neutral-900">
                                <p className="text-xs text-neutral-500 uppercase">Reliability</p>
                                <p className="text-lg font-bold text-green-500">98%</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Invoice Modal */}
            <Dialog open={isInvoiceModalOpen} onOpenChange={setIsInvoiceModalOpen}>
                <DialogContent className="bg-neutral-900 border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Send Invoice</DialogTitle>
                        <DialogDescription>
                            Create an invoice for the requested items.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="item" className="text-right">Item</Label>
                            <Input id="item" value={invoiceItem} onChange={(e) => setInvoiceItem(e.target.value)} className="col-span-3 bg-black" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="amount" className="text-right">Amount ($)</Label>
                            <Input id="amount" value={invoiceAmount} onChange={(e) => setInvoiceAmount(e.target.value)} className="col-span-3 bg-black" placeholder="500" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={handleSendInvoice} className="bg-blue-600 hover:bg-blue-700">Send Invoice</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dispatch Modal */}
            <Dialog open={isDispatchModalOpen} onOpenChange={setIsDispatchModalOpen}>
                <DialogContent className="bg-neutral-900 border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Confirm Dispatch</DialogTitle>
                        <DialogDescription>
                            Enter shipping details to release 10% funds.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="courier" className="text-right">Courier</Label>
                            <Input id="courier" value={courierName} onChange={(e) => setCourierName(e.target.value)} className="col-span-3 bg-black" placeholder="DHL, FedEx, etc." />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="tracking" className="text-right">Tracking ID</Label>
                            <Input id="tracking" value={trackingId} onChange={(e) => setTrackingId(e.target.value)} className="col-span-3 bg-black" placeholder="TRK-123456789" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={confirmDispatch} className="bg-green-600 hover:bg-green-700">Confirm & Dispatch</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
