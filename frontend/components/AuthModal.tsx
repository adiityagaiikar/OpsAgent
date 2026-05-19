"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
}

export function AuthModal({ isOpen, onClose, initialMode = "login" }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"shopkeeper" | "supplier">("shopkeeper");

  // Reset state when mode changes
  React.useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const payload = mode === "login" 
      ? { email, password } 
      : { name, email, password, role };

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Something went wrong");
      }

      if (mode === "login") {
        // Login Success
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify({ name: data.name, role: data.role }));
        
        onClose();
        
        // Redirect based on role
        if (data.role === "supplier") {
          router.push("/manufacturer");
        } else {
          router.push("/dashboard");
        }
      } else {
        // Signup Success -> Switch to login or auto-login
        // For now, let's just switch to login and show success message
        setMode("login");
        setError("Account created! Please log in."); // Using error field for message for simplicity
        setIsLoading(false); // Stop loading to let them log in
        return; 
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      if (mode === "login") setIsLoading(false); // Only stop loading if we didn't switch modes
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 p-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 shadow-2xl">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 text-neutral-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-white">
                  {mode === "login" ? "Welcome Back" : "Create an Account"}
                </h2>
                <p className="text-sm text-neutral-400">
                  {mode === "login"
                    ? "Enter your credentials to access your dashboard."
                    : "Join the network to automate your supply chain."}
                </p>
              </div>

              {error && (
                <div className={`mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${error.includes("created") ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-blue-500"
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-blue-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-blue-500"
                    required
                  />
                </div>

                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label>I am a...</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div
                        onClick={() => setRole("shopkeeper")}
                        className={`cursor-pointer rounded-xl border p-4 text-center transition-all ${
                          role === "shopkeeper"
                            ? "border-blue-500 bg-blue-500/10 text-white"
                            : "border-white/10 bg-white/5 text-neutral-400 hover:border-white/20"
                        }`}
                      >
                        <div className="mb-1 font-semibold">Retailer</div>
                        <div className="text-[10px] opacity-70">Shop Owner</div>
                      </div>
                      <div
                        onClick={() => setRole("supplier")}
                        className={`cursor-pointer rounded-xl border p-4 text-center transition-all ${
                          role === "supplier"
                            ? "border-blue-500 bg-blue-500/10 text-white"
                            : "border-white/10 bg-white/5 text-neutral-400 hover:border-white/20"
                        }`}
                      >
                        <div className="mb-1 font-semibold">Distributor</div>
                        <div className="text-[10px] opacity-70">Manufacturer</div>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {mode === "login" ? "Sign In" : "Create Account"}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-neutral-400">
                {mode === "login" ? (
                  <>
                    Don't have an account?{" "}
                    <button
                      onClick={() => setMode("signup")}
                      className="text-blue-500 hover:underline"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      onClick={() => setMode("login")}
                      className="text-blue-500 hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
