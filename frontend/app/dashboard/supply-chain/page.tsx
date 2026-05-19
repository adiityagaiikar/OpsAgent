"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Check,
  Clock,
  CloudRain,
  MapPin,
  ShieldCheck,
  Truck,
  Wallet,
  FileText,
  ScanLine,
  ChevronRight,
  Package
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PaymentModal } from "@/components/payment-modal";
import { api } from "@/lib/api";

export default function SupplyChainPage() {
  const [activeTab, setActiveTab] = useState<"negotiation" | "escrow" | "delivery">("negotiation");
  const [currentOrder, setCurrentOrder] = useState<any>(null); // Store fetched order

  // Phase 1 State
  const [predictionRun, setPredictionRun] = useState(false);
  const [orderApproved, setOrderApproved] = useState(false);

  // Phase 2 State
  const [escrowLocked, setEscrowLocked] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Phase 3 State
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  // FETCH ORDERS ON LOAD
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const orders = await api.getOrders();
        if (orders.length > 0) {
          const latest = orders[0];
          setCurrentOrder(latest);

          // Hydrate State based on DB Status
          if (latest.status === 'PENDING') {
            setActiveTab("escrow");
            setOrderApproved(true);
            setEscrowLocked(true); // Assuming pending means created & locked? Or waiting? 
            // Actually, if created via payment, it's locked.
          } else if (latest.status === 'DISPATCHED') {
            setActiveTab("delivery");
            setOrderApproved(true);
            setEscrowLocked(true);
          } else if (latest.status === 'DELIVERED') {
            setActiveTab("delivery");
            setOrderApproved(true);
            setEscrowLocked(true);
            setVerified(true);
          }
        }
      } catch (err) {
        console.error("Failed to fetch orders", err);
      }
    };
    fetchOrders();
  }, []);


  // --- HANDLERS ---
  const runPrediction = () => {
    setPredictionRun(true);
  }

  const approveOrder = () => {
    setOrderApproved(true);
    setTimeout(() => {
      setActiveTab("escrow");
    }, 1000);
  }

  const handlePaymentSuccess = async () => {
    try {
      // Create Order in DB
      const newOrder = {
        orderId: `PO-${Date.now()}`,
        supplierId: "65cb...mock", // In real app, select supplier
        amount: 250000,
        details: "Lays Classic Chips (50 Boxes)",
        paymentMethod: "CRYPTO", // or from modal
        txHash: "0x123...mock",
        supplierAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
      };
      await api.createOrder(newOrder);

      setEscrowLocked(true);
      setTimeout(() => {
        setActiveTab("delivery");
        // Re-fetch to confirm? Or just update local state
      }, 1500);
    } catch (err) {
      console.error("Failed to create order", err);
    }
  }

  const lockEscrow = () => {
    // Replaced by handlePaymentSuccess
  }

  const verifyDelivery = () => {
    setVerifying(true);
    // Simulate AI working
    setTimeout(() => {
      setVerifying(false);
      setVerified(true);
    }, 2500);
  }


  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {currentOrder ? `Active Order #${currentOrder.orderId}` : "New Order Negotiation"}
          </h2> // ... keep the rest
          <p className="text-neutral-400">Supplier: Lays Distributor Inc.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-blue-400 border-blue-500/30 bg-blue-500/10 px-3 py-1">
            Crypto Payment
          </Badge>
          <Badge variant="outline" className="text-purple-400 border-purple-500/30 bg-purple-500/10 px-3 py-1">
            AI Monitored
          </Badge>
        </div>
      </div>

      {/* TIMELINE PROGRESS */}
      <div className="flex items-center justify-between px-10 py-6 bg-[#0A0A0A] border border-white/5 rounded-xl">
        <TimelineStep
          step={1}
          title="Negotiation"
          active={activeTab === "negotiation"}
          completed={orderApproved}
        />
        <div className={`h-0.5 flex-1 mx-4 ${orderApproved ? 'bg-blue-500' : 'bg-white/10'}`} />
        <TimelineStep
          step={2}
          title="Escrow Lock"
          active={activeTab === "escrow"}
          completed={escrowLocked}
        />
        <div className={`h-0.5 flex-1 mx-4 ${escrowLocked ? 'bg-blue-500' : 'bg-white/10'}`} />
        <TimelineStep
          step={3}
          title="Delivery & Verify"
          active={activeTab === "delivery"}
          completed={verified}
        />
      </div>


      {/* MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT COLUMN: The Workflow */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">

            {/* PHASE 1: NEGOTIATION */}
            {activeTab === "negotiation" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                key="negotiation"
                className="space-y-6"
              >
                {/* Invoice Card */}
                <Card className="bg-[#0A0A0A] border-white/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <FileText className="w-5 h-5 text-blue-500" />
                      Draft Invoice
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between p-4 bg-white/5 rounded-lg border border-white/5">
                      <span className="text-neutral-400">Item</span>
                      <span className="text-white font-medium">Lays Classic Chips (50 Boxes)</span>
                    </div>
                    <div className="flex justify-between p-4 bg-white/5 rounded-lg border border-white/5">
                      <span className="text-neutral-400">Total Amount</span>
                      <span className="text-white font-medium">1.0 ETH ($2,500)</span>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Prediction Widget */}
                <Card className="bg-gradient-to-br from-purple-900/10 to-black border-purple-500/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-purple-400">
                      <Clock className="w-5 h-5" />
                      AI Delay Prediction
                    </CardTitle>
                    <CardDescription>Analyzing route conditions before you pay.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!predictionRun ? (
                      <Button onClick={runPrediction} className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                        Run Analysis
                      </Button>
                    ) : ( // Prediction Result
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="space-y-4"
                      >
                        <div className="flex items-center gap-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                          <CloudRain className="w-8 h-8 text-yellow-500" />
                          <div>
                            <h4 className="font-bold text-white">High Risk: Rain Delay</h4>
                            <p className="text-sm text-yellow-400">Predicted Arrival: +4 Days (1 day late)</p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <Button variant="outline" className="flex-1 border-white/10 text-white hover:bg-white/5">Request Discount</Button>
                          <Button onClick={approveOrder} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                            Accept & Proceed
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* PHASE 2: ESCROW */}
            {activeTab === "escrow" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                key="escrow"
                className="space-y-6"
              >
                <Card className="bg-[#0A0A0A] border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500" />
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-500" />
                      Smart Contract Escrow
                    </CardTitle>
                    <CardDescription>Funds are locked and only released upon AI verification.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-6 bg-white/5 rounded-xl border border-white/5 text-center">
                      <div className="text-4xl font-bold text-white mb-2">1.0 ETH</div>
                      <div className="text-sm text-neutral-400">Amount to Lock</div>
                    </div>

                    {!escrowLocked ? (
                      <Button onClick={() => setShowPaymentModal(true)} className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 text-white">
                        <Wallet className="w-5 h-5 mr-2" /> Approve & Lock Funds
                      </Button>
                    ) : (
                      <div className="flex flex-col items-center py-4 text-emerald-500">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-2"
                        >
                          <Check className="w-6 h-6" />
                        </motion.div>
                        <p className="font-semibold">Funds Locked Successfully</p>
                        <p className="text-sm text-center text-neutral-500 mt-2">Redirecting to Live Tracking...</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* PHASE 3: DELIVERY */}
            {activeTab === "delivery" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key="delivery"
                className="space-y-6"
              >
                {/* DELIVERY STATUS */}
                <Card className="bg-[#0A0A0A] border-white/5">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Truck className="w-5 h-5 text-blue-500" />
                      Shipment Arrived
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-6">
                      <p className="text-blue-400 text-sm">Driver is at the location. Please verify the stock to release payment.</p>
                    </div>

                    {!verified ? (
                      <div className="text-center">
                        {/* MOCK CAMERA UI */}
                        <div className="aspect-video bg-black rounded-xl border-2 border-dashed border-neutral-700 flex flex-col items-center justify-center relative overflow-hidden mb-4 group cursor-pointer hover:border-neutral-500 transition-colors" onClick={verifyDelivery}>

                          {!verifying ? (
                            <>
                              <Package className="w-12 h-12 text-neutral-600 mb-2 group-hover:text-neutral-400" />
                              <p className="text-neutral-500 font-medium">Click to Scan Boxes (Simulate)</p>
                            </>
                          ) : (
                            <>
                              {/* SCANNING ANIMATION */}
                              <motion.div
                                className="absolute inset-0 bg-blue-500/20"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                              />
                              <motion.div
                                className="absolute top-0 left-0 w-full h-1 bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.8)]"
                                animate={{ top: ["0%", "100%", "0%"] }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                              />
                              <div className="relative z-10 bg-black/50 px-4 py-2 rounded-full backdrop-blur text-white font-mono">
                                Adding Count...
                              </div>
                            </>
                          )}
                        </div>

                        {verifying && <p className="text-neutral-400 text-sm animate-pulse">AI is counting items...</p>}
                      </div>
                    ) : (
                      /* VERIFIED SUCCESS STATE */
                      <div className="space-y-4">
                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Check className="w-5 h-5 text-green-500" />
                            <div>
                              <p className="text-white font-medium">Verified: 50/50 Boxes</p>
                              <p className="text-xs text-neutral-400">Match 100%</p>
                            </div>
                          </div>
                          <Badge className="bg-green-500 text-white">Success</Badge>
                        </div>

                        <div className="p-4 bg-neutral-900 rounded-xl border border-white/5">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-neutral-400 text-sm">Smart Contract Status</span>
                            <span className="text-emerald-500 text-sm font-mono">EXECUTED</span>
                          </div>
                          <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: "10%" }}
                              animate={{ width: "100%" }}
                              transition={{ duration: 1 }}
                              className="h-full bg-emerald-500"
                            />
                          </div>
                          <p className="text-xs text-neutral-500 mt-2">Transaction Hash: 0x71...89a</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

          </AnimatePresence>
        </div>


        {/* RIGHT COLUMN: Details */}
        <div className="space-y-6">
          {/* Map Placeholder */}
          <Card className="bg-[#0A0A0A] border-white/5 min-h-[300px] relative overflow-hidden">
            <div className="absolute inset-0 bg-neutral-900">
              {/* Simulated Map */}
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
              <div className="absolute top-1/2 left-1/4 w-3 h-3 bg-blue-500 rounded-full animate-ping" />
              <div className="absolute top-1/2 left-1/4 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />

              <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />

              {/* Path */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <path d="M100 150 Q 200 100 300 200" stroke="#3B82F6" strokeWidth="2" fill="none" strokeDasharray="5 5" />
              </svg>
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur p-3 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 text-white text-sm">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>En Route: 50km remaining</span>
              </div>
            </div>
          </Card>

          {/* Smart Contract Info */}
          <Card className="bg-[#0A0A0A] border-white/5">
            <CardHeader>
              <CardTitle className="text-sm text-neutral-400">Contract Ledger</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Address</span>
                <span className="text-white font-mono">0x4a...9f2</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Escrow Type</span>
                <span className="text-white">90/10 Split</span>
              </div>
            </CardContent>
          </Card>
        </div>

      </div> {/* Closes Grid */}

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        orderId="PO-2026-001"
        amountETH="0.1" // Lower amount for testing
        amountINR="₹2,50,000"
        supplierAddress="0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
        itemDetails="Lays Classic Chips (50 Boxes)"
        onSuccess={handlePaymentSuccess}
      />
    </div >
  );
}

function TimelineStep({ step, title, active, completed }: { step: number, title: string, active: boolean, completed: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${active || completed ? 'opacity-100' : 'opacity-40'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${completed ? 'bg-green-500 text-white' :
        active ? 'bg-blue-600 text-white' :
          'bg-neutral-800 text-white'
        }`}>
        {completed ? <Check className="w-4 h-4" /> : step}
      </div>
      <span className={`text-sm font-medium ${active ? 'text-white' : 'text-neutral-400'}`}>
        {title}
      </span>
    </div>
  )
}