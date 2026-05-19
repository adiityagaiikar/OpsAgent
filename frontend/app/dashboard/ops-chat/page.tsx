"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Image as ImageIcon, FileText, Check, ShieldCheck, AlertTriangle, MessageSquare, Clock, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PaymentModal } from "@/components/PaymentModal";
import { api } from "@/lib/api";

interface Message {
    _id?: string;
    id?: number;
    senderId: string;
    receiverId: string;
    message: string;
    type?: "text" | "invoice" | "renegotiate" | "system";
    data?: any;
    timestamp?: string;
}

export default function OpsChatPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    // Track paid invoice IDs (using Set for O(1) lookups)
    const [paidInvoiceIds, setPaidInvoiceIds] = useState<Set<string>>(new Set());

    // Quote Request State
    const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [selectedSupplier, setSelectedSupplier] = useState<string>("");
    const [quoteQuantity, setQuoteQuantity] = useState("");

    // Renegotiate State
    const [isRenegotiateModalOpen, setIsRenegotiateModalOpen] = useState(false);
    const [renegotiateAmount, setRenegotiateAmount] = useState("");
    const [activeInvoice, setActiveInvoice] = useState<any>(null);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Poll for messages (System alerts + Chats)
    useEffect(() => {
        // Load paid invoices from local storage on mount
        const savedPaidIds = localStorage.getItem("paidInvoiceIds");
        if (savedPaidIds) {
            try {
                setPaidInvoiceIds(new Set(JSON.parse(savedPaidIds)));
            } catch (e) {
                console.error("Failed to parse paid invoice IDs", e);
            }
        }

        const fetchMessages = async () => {
            try {
                // Fetch ALL messages (Master Feed)
                const allMsgs = await api.getAllMessages();

                // Transform backend format to UI format
                const formattedMsgs = allMsgs.map((msg: any) => {
                    const isInvoice = msg.message.startsWith("INVOICE_JSON:");
                    const isRenegotiate = msg.message.startsWith("RENEGOTIATE_JSON:");

                    let data = null;
                    if (isInvoice) {
                        try {
                            data = JSON.parse(msg.message.replace("INVOICE_JSON:", ""));
                        } catch (e) {
                            console.error("Failed to parse invoice", e);
                        }
                    } else if (isRenegotiate) {
                        try {
                            data = JSON.parse(msg.message.replace("RENEGOTIATE_JSON:", ""));
                        } catch (e) {
                            console.error("Failed to parse renegotiate", e);
                        }
                    }

                    return {
                        _id: msg._id,
                        id: msg._id,
                        senderId: msg.senderId.toString(),
                        receiverId: msg.receiverId.toString(),
                        message: isInvoice ? "Invoice Received" : isRenegotiate ? "Renegotiation Request" : msg.message,
                        type: isInvoice ? "invoice" : isRenegotiate ? "renegotiate" : "text",
                        data: data,
                        timestamp: msg.timestamp
                    };
                });
                setMessages(formattedMsgs);
            } catch (err) {
                // Silent fail or log
                console.log("Polling...", err);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Faster polling
        return () => clearInterval(interval);
    }, []);

    // Scroll to bottom effect...
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("image", file);

        // Optimistic UI update
        setMessages(prev => [...prev, {
            senderId: "ME",
            receiverId: "SYSTEM",
            message: "Uploading invoice for analysis...",
            timestamp: new Date().toISOString()
        }]);

        try {
            // Upload to backend
            const response = await fetch("http://localhost:5000/api/payment-delay/analyze", {
                method: "POST",
                body: formData // No headers needed, browser sets multipart
            });

            if (!response.ok) throw new Error("Upload failed");

            const data = await response.json();

            // Simulate System Response with Invoice Data
            setMessages(prev => [...prev, {
                senderId: "SYSTEM",
                receiverId: "ME",
                message: `INVOICE_JSON:${JSON.stringify(data)}`,
                timestamp: new Date().toISOString()
            }]);

            toast.success("Invoice analyzed successfully!");

        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Failed to analyze invoice.");
            setMessages(prev => [...prev, {
                senderId: "SYSTEM",
                receiverId: "ME",
                message: "Error analyzing invoice. Please try again.",
                timestamp: new Date().toISOString()
            }]);
        }
    };

    const handleSendMessage = async () => {
        console.log("handleSendMessage triggered. Input:", inputValue);
        if (!inputValue.trim()) return;

        // Check for specific "request quote" trigger
        if (inputValue.toLowerCase().includes("request quote")) {
            console.log("Request Quote detected");
            // Open Modal
            try {
                const supplierList = await api.getSuppliers();
                console.log("Suppliers fetched:", supplierList);
                setSuppliers(supplierList);
                setIsQuoteModalOpen(true);
                console.log("Modal state set to true");
            } catch (err) {
                console.error("Failed to fetch suppliers", err);
                toast.error("Failed to fetch suppliers");
            }
            return;
        }

        // Normal Message (assuming chatting with last context or just logging)
        // For this demo, user sends to 'SYSTEM' or generic.
        // In a real chat, you'd select a conversation partner first.
        setMessages(prev => [...prev, {
            senderId: "ME",
            receiverId: "SYSTEM",
            message: inputValue,
            timestamp: new Date().toISOString()
        }]);
        setInputValue("");
    };

    const sendQuoteRequest = async () => {
        if (!selectedSupplier || !quoteQuantity) return;

        try {
            await api.sendMessage({
                receiverId: selectedSupplier,
                message: `Requesting quote for ${quoteQuantity} boxes.`,
                orderId: `RFQ-${Date.now()}`
            });

            toast.success("Quote request sent!");
            setIsQuoteModalOpen(false);
            setInputValue("");

            // Add to local view as confirmation
            setMessages(prev => [...prev, {
                senderId: "ME",
                receiverId: selectedSupplier,
                message: `Requesting quote for ${quoteQuantity} boxes.`,
                timestamp: new Date().toISOString()
            }]);

        } catch (err) {
            toast.error("Failed to send quote request");
        }
    };

    const handleRenegotiateClick = (invoiceData: any, senderId: string, messageId?: string) => {
        setActiveInvoice({ ...invoiceData, senderId, messageId });
        setRenegotiateAmount("");
        setIsRenegotiateModalOpen(true);
    };

    const submitRenegotiation = async () => {
        if (!activeInvoice || !renegotiateAmount) return;

        try {
            const payload = {
                item: activeInvoice.item,
                originalPrice: activeInvoice.amount,
                counterOffer: renegotiateAmount,
                originalInvoiceId: activeInvoice.id
            };

            await api.sendMessage({
                receiverId: activeInvoice.senderId,
                message: `RENEGOTIATE_JSON:${JSON.stringify(payload)}`,
                orderId: `NEG-${Date.now()}`
            });

            toast.success("Renegotiation request sent");
            setIsRenegotiateModalOpen(false);

            // Optimistic update
            setMessages(prev => [...prev, {
                senderId: "ME",
                receiverId: activeInvoice.senderId,
                message: "Renegotiation Request Sent",
                timestamp: new Date().toISOString()
            }]);

        } catch (err) {
            toast.error("Failed to send request");
        }
    };

    const payInvoice = (invoiceData: any, senderId: string, messageId?: string) => {
        setActiveInvoice({ ...invoiceData, senderId, messageId });
        setIsPaymentModalOpen(true);
    };

    const handlePaymentComplete = async (method: "crypto" | "fiat") => {
        // Mark this specific invoice as paid
        if (activeInvoice?.messageId) {
            setPaidInvoiceIds(prev => {
                const newSet = new Set(prev);
                newSet.add(activeInvoice.messageId);
                // Save to localStorage
                localStorage.setItem("paidInvoiceIds", JSON.stringify(Array.from(newSet)));
                return newSet;
            });
        }

        // Here you would call the backend to record the payment
        // For now, just simulating the message update
        // Call Backend to Create Order
        try {
            if (activeInvoice && activeInvoice.senderId) {
                // 1. Send Confirmation Message
                await api.sendMessage({
                    receiverId: activeInvoice.senderId,
                    message: `Payment Confirmed via ${method.toUpperCase()}. Escrow initiated for invoice.`
                });

                // 2. Create Actual Order Record
                const orderPayload = {
                    orderId: `ORD-${Date.now()}`, // Unique ID
                    supplierId: activeInvoice.senderId,
                    amount: parseFloat(activeInvoice.amount.replace(/[^0-9.]/g, '')),
                    details: activeInvoice.item,
                    paymentMethod: method === 'fiat' ? 'UPI' : 'CRYPTO',
                    txHash: `TX-${Date.now()}`, // Mock hash for now if not provided
                    supplierAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e" // Valid Mock Address
                };

                await api.createOrder(orderPayload);
                toast.success("Order Created & Payment Recorded");
            }
        } catch (e) {
            console.error(e);
            toast.error("Failed to record order");
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]">
            {/* Chat Area */}
            <Card className="lg:col-span-2 flex flex-col h-full bg-[#050505] border-white/5 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>

                <div className="p-4 border-b border-white/5 backdrop-blur-md bg-white/5 flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-500/30">
                            <ShieldCheck className="h-5 w-5 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-white">Operations Channel</h2>
                            <p className="text-xs text-neutral-400 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Secure & Encrypted
                            </p>
                        </div>
                    </div>
                </div>

                <ScrollArea className="flex-1 p-4 relative z-10" ref={scrollRef}>
                    <div className="space-y-6">
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4 opacity-50">
                                <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center mb-2">
                                    <MessageSquare className="h-8 w-8 text-neutral-500" />
                                </div>
                                <div>
                                    <p className="text-neutral-400 font-medium">OpsChat Online</p>
                                    <p className="text-xs text-neutral-600 mt-1">System alerts and negotiations will appear here.</p>
                                </div>
                            </div>
                        )}

                        {messages.map((msg, idx) => {
                            const isPaid = msg._id ? paidInvoiceIds.has(msg._id) : false;

                            return (
                                <div key={idx} className={`flex ${msg.senderId === "ME" || msg.senderId === localStorage.getItem('userId') ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[85%] relative group ${msg.senderId === "ME" || msg.senderId === localStorage.getItem('userId') ? "items-end" : "items-start"
                                        } flex flex-col`}>

                                        {/* Sender Label */}
                                        <span className="text-[10px] text-neutral-500 mb-1 px-1">
                                            {msg.senderId === "ME" || msg.senderId === localStorage.getItem('userId') ? "You" :
                                                msg.senderId === "SYSTEM" ? "System Alert" : "Decentralized Supplier"}
                                        </span>

                                        <div className={`relative rounded-2xl p-4 overflow-hidden shadow-lg border backdrop-blur-xl transition-all duration-300 hover:shadow-blue-500/5 ${msg.senderId === "SYSTEM" ? "bg-red-950/30 border-red-500/30 text-red-100" :
                                            msg.senderId === "ME" || msg.senderId === localStorage.getItem('userId')
                                                ? "bg-blue-600/10 border-blue-500/20 text-blue-50 rounded-tr-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-10"
                                                : "bg-neutral-900/60 border-white/10 text-neutral-200 rounded-tl-none"
                                            }`}>

                                            {/* SYSTEM ALERT */}
                                            {msg.senderId === "SYSTEM" && (
                                                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-red-500/20">
                                                    <div className="p-1 rounded bg-red-500/20">
                                                        <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                                                    </div>
                                                    <span className="font-bold text-xs tracking-wider text-red-400">CRITICAL ALERT</span>
                                                </div>
                                            )}

                                            {/* RENEGOTIATE CARD */}
                                            {msg.type === "renegotiate" && (
                                                <div className="mb-3">
                                                    <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 relative overflow-hidden">
                                                        <div className="absolute top-0 right-0 p-2 opacity-10">
                                                            <DollarSign className="h-12 w-12 text-amber-500" />
                                                        </div>

                                                        <div className="flex items-center gap-2 mb-3 text-amber-400">
                                                            <Clock className="h-4 w-4" />
                                                            <span className="text-xs font-bold uppercase tracking-wider">Renegotiation Request</span>
                                                        </div>

                                                        <div className="space-y-2 mb-3 relative z-10">
                                                            <div className="flex justify-between items-center">
                                                                <span className="text-xs text-neutral-400">Item:</span>
                                                                <span className="text-sm font-medium text-white">{msg.data?.item}</span>
                                                            </div>
                                                            <div className="flex justify-between items-center bg-black/40 p-2 rounded-lg border border-white/5">
                                                                <span className="text-xs text-amber-200/70">Counter Offer</span>
                                                                <span className="font-mono font-bold text-amber-400 text-lg">{msg.data?.counterOffer}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* INVOICE CARD (TICKET STYLE) */}
                                            {msg.type === "invoice" && msg.data && (
                                                <div className="mb-3 mt-1 min-w-[280px]">
                                                    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl relative overflow-hidden shadow-2xl">
                                                        {/* Left/Right Cutouts */}
                                                        <div className="absolute -left-3 top-1/2 h-6 w-6 rounded-full bg-[#050505] border-r border-white/10 z-10 transform -translate-y-1/2"></div>
                                                        <div className="absolute -right-3 top-1/2 h-6 w-6 rounded-full bg-[#050505] border-l border-white/10 z-10 transform -translate-y-1/2"></div>

                                                        {/* Dashed Line */}
                                                        <div className="absolute top-1/2 left-4 right-4 h-px border-t border-dashed border-white/20 transform -translate-y-1/2 pointer-events-none"></div>

                                                        {/* Top Section */}
                                                        <div className="p-4 pb-6 bg-gradient-to-b from-white/5 to-transparent">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="p-1.5 rounded-lg bg-blue-500/20 border border-blue-500/30">
                                                                        <FileText className="h-3.5 w-3.5 text-blue-400" />
                                                                    </div>
                                                                    <span className="text-xs font-bold text-blue-100 uppercase tracking-wider">Invoice</span>
                                                                </div>
                                                                <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${isPaid ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}`}>
                                                                    {isPaid ? 'PAID' : 'PENDING'}
                                                                </div>
                                                            </div>
                                                            <div className="mt-3">
                                                                <p className="text-xs text-neutral-400 mb-0.5">Total Amount</p>
                                                                <p className="text-2xl font-bold text-white tracking-tight">{msg.data.amount}</p>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Section */}
                                                        <div className="p-4 pt-6 bg-black/40">
                                                            <div className="flex justify-between items-center mb-4">
                                                                <span className="text-xs text-neutral-500">Item</span>
                                                                <span className="text-sm font-medium text-neutral-300">{msg.data.item}</span>
                                                            </div>

                                                            {!isPaid && (
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <Button
                                                                        onClick={() => payInvoice(msg.data, msg.senderId, msg._id)}
                                                                        size="sm"
                                                                        className="bg-emerald-600 hover:bg-emerald-500 text-white border-0 shadow-lg shadow-emerald-900/20 h-9 font-medium"
                                                                    >
                                                                        Pay Now
                                                                    </Button>
                                                                    <Button
                                                                        onClick={() => handleRenegotiateClick(msg.data, msg.senderId, msg._id)}
                                                                        size="sm"
                                                                        variant="outline"
                                                                        className="border-white/10 hover:bg-white/10 bg-transparent text-neutral-300 h-9"
                                                                    >
                                                                        Renegotiate
                                                                    </Button>
                                                                </div>
                                                            )}
                                                            {isPaid && (
                                                                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2 text-center">
                                                                    <p className="text-xs text-emerald-400 font-medium flex items-center justify-center gap-1">
                                                                        <Check className="h-3 w-3" /> Payment Complete
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Text Message */}
                                            {msg.type === "text" && (
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap relative z-10">{msg.message}</p>
                                            )}

                                        </div>

                                        {/* Timestamp */}
                                        <span className="text-[10px] text-neutral-600 mt-1 px-1">
                                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-4 border-t border-white/5 bg-[#050505] backdrop-blur-xl relative z-10">
                    <div className="flex gap-2 items-center bg-white/5 rounded-xl border border-white/10 p-1.5 pl-3 transition-colors focus-within:border-blue-500/50 focus-within:bg-white/10">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 h-8 w-8 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <ImageIcon className="h-4 w-4" />
                        </Button>
                        <Input
                            placeholder="Type 'Request quote' or a message..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                            className="flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-white px-2 placeholder:text-neutral-500"
                        />
                        <Button onClick={handleSendMessage} size="icon" className="h-8 w-8 rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 transition-all">
                            <Send className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                    <div className="flex justify-center mt-2">
                        <p className="text-[10px] text-neutral-600">Press Enter to send</p>
                    </div>
                </div>
            </Card>

            {/* Sidebar Context */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileUpload}
            />

            <div className="space-y-6">
                <Card className="bg-[#0A0A0A] border-white/5">
                    <CardHeader>
                        <CardTitle className="text-white text-sm">Active Negotiation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-neutral-400 text-sm">No active negotiations selected.</p>
                    </CardContent>
                </Card>
            </div>

            {/* Quote Request Modal */}
            <Dialog open={isQuoteModalOpen} onOpenChange={setIsQuoteModalOpen}>
                <DialogContent className="bg-neutral-900 border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Request Quote</DialogTitle>
                        <DialogDescription>
                            Select a manufacturer to send a quote request to.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="supplier" className="text-right">
                                Supplier
                            </Label>
                            <select
                                id="supplier"
                                className="col-span-3 flex h-10 w-full rounded-md border border-input bg-black px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={selectedSupplier}
                                onChange={(e) => setSelectedSupplier(e.target.value)}
                            >
                                <option value="">Select Manufacturer</option>
                                {suppliers.map(s => (
                                    <option key={s._id} value={s._id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="quantity" className="text-right">
                                Details
                            </Label>
                            <Input
                                id="quantity"
                                placeholder="e.g. 50 boxes of Chips"
                                className="col-span-3 bg-black"
                                value={quoteQuantity}
                                onChange={(e) => setQuoteQuantity(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={sendQuoteRequest} className="bg-blue-600 hover:bg-blue-700">Send Request</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Renegotiate Modal */}
            <Dialog open={isRenegotiateModalOpen} onOpenChange={setIsRenegotiateModalOpen}>
                <DialogContent className="bg-neutral-900 border-white/10 text-white">
                    <DialogHeader>
                        <DialogTitle>Renegotiate Price</DialogTitle>
                        <DialogDescription>
                            Propose a new price or counter-offer to the manufacturer.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="counter-offer" className="text-right">
                                Counter Offer
                            </Label>
                            <Input
                                id="counter-offer"
                                placeholder="$450 or 450"
                                className="col-span-3 bg-black"
                                value={renegotiateAmount}
                                onChange={(e) => setRenegotiateAmount(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={submitRenegotiation} className="bg-blue-600 hover:bg-blue-700">Send Proposal</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Payment Modal */}
            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                amount={activeInvoice?.amount || "0"}
                item={activeInvoice?.item || "Unknown Item"}
                onPaymentComplete={handlePaymentComplete}
            />
        </div>
    );
}

function Badge({ children, className, variant }: any) {
    return <span className={`px-2 py-0.5 rounded text-xs font-medium ${className}`}>{children}</span>
}
