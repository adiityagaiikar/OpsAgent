import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CreditCard, Wallet, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    amount: string;
    item: string;
    onPaymentComplete: (method: "crypto" | "fiat") => void;
}

export function PaymentModal({ isOpen, onClose, amount, item, onPaymentComplete }: PaymentModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [activeTab, setActiveTab] = useState("crypto");

    // Crypto State
    const [walletConnected, setWalletConnected] = useState(false);
    const [walletAddress, setWalletAddress] = useState("");

    // Fiat State
    const [upiId, setUpiId] = useState("");

    const handleConnectWallet = () => {
        setIsLoading(true);
        // Simulate wallet connection
        setTimeout(() => {
            setWalletConnected(true);
            setWalletAddress("0x71C...3A19");
            setIsLoading(false);
            toast.success("Wallet Connected");
        }, 1500);
    };

    const handlePayment = async () => {
        setIsLoading(true);

        try {
            // Simulate Payment Processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            setIsSuccess(true);
            toast.success("Payment Successful!", {
                description: activeTab === "crypto"
                    ? `1.0 ETH locked in Escrow Contract 0x8f...21a`
                    : "Payment processed via Gateway. Funds held in Escrow."
            });

            setTimeout(() => {
                onPaymentComplete(activeTab as "crypto" | "fiat");
                setIsSuccess(false);
                setWalletConnected(false); // Reset
                onClose();
            }, 1500);

        } catch (error) {
            toast.error("Payment Failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="bg-neutral-900 border-white/10 text-white sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Secure Payment</DialogTitle>
                    <DialogDescription>
                        Complete payment for <b>{item}</b>. Funds will be held in Escrow until delivery is confirmed.
                    </DialogDescription>
                </DialogHeader>

                {isSuccess ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4">
                        <CheckCircle className="h-16 w-16 text-green-500 animate-in zoom-in duration-300" />
                        <p className="text-xl font-bold text-white">Payment Confirmed</p>
                        <p className="text-sm text-neutral-400">Escrow Initiated</p>
                    </div>
                ) : (
                    <Tabs defaultValue="crypto" value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 bg-black border border-white/10">
                            <TabsTrigger value="crypto" className="data-[state=active]:bg-neutral-800">
                                <Wallet className="w-4 h-4 mr-2" /> Crypto (ETH)
                            </TabsTrigger>
                            <TabsTrigger value="fiat" className="data-[state=active]:bg-neutral-800">
                                <CreditCard className="w-4 h-4 mr-2" /> Fiat / UPI
                            </TabsTrigger>
                        </TabsList>

                        <div className="py-6">
                            <div className="mb-6 bg-blue-900/20 border border-blue-500/20 rounded-lg p-4 flex justify-between items-center">
                                <span className="text-sm text-blue-200">Amount to lock</span>
                                <span className="text-xl font-bold text-white">{amount}</span>
                            </div>

                            <TabsContent value="crypto" className="space-y-4 mt-0">
                                {!walletConnected ? (
                                    <div className="text-center space-y-4">
                                        <div className="p-4 border border-dashed border-white/20 rounded-lg">
                                            <p className="text-sm text-neutral-400 mb-2">Connect your Web3 Wallet</p>
                                            <Button onClick={handleConnectWallet} disabled={isLoading} variant="outline" className="w-full border-white/10 hover:bg-white/10">
                                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4" />}
                                                Connect MetaMask
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex justify-between text-sm py-2 border-b border-white/10">
                                            <span className="text-neutral-400">Connected</span>
                                            <span className="font-mono text-green-400">{walletAddress}</span>
                                        </div>
                                        <Button onClick={handlePayment} disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700">
                                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Pay via Smart Contract"}
                                        </Button>
                                    </div>
                                )}
                            </TabsContent>

                            <TabsContent value="fiat" className="space-y-4 mt-0">
                                <div className="space-y-2">
                                    <Label htmlFor="upi">UPI ID / Card</Label>
                                    <Input
                                        id="upi"
                                        placeholder="user@upi"
                                        className="bg-black border-white/10"
                                        value={upiId}
                                        onChange={(e) => setUpiId(e.target.value)}
                                    />
                                </div>
                                <Button onClick={handlePayment} disabled={isLoading || !upiId} className="w-full bg-green-600 hover:bg-green-700">
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Pay Securely"}
                                </Button>
                            </TabsContent>
                        </div>
                    </Tabs>
                )}
            </DialogContent>
        </Dialog>
    );
}
