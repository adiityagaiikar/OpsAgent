"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import BentoGrid from "@/components/BentoGrid";
import Process from "@/components/Process";
import Starfield from "@/components/Starfield";
import { AuthModal } from "@/components/AuthModal";

export default function LandingPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  const handleOpenAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  return (
    <main className="min-h-screen bg-black relative selection:bg-blue-500/30">
      <Starfield />
      <div className="relative z-10">
        <Navbar onOpenAuth={handleOpenAuth} />
        <Hero onOpenAuth={handleOpenAuth} />
        <BentoGrid />
        <Process />
      </div>

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialMode={authMode} 
      />

      <footer className="py-12 border-t border-white/10 bg-[#050505]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="font-bold text-white text-[10px]">OA</span>
            </div>
            <span className="font-bold text-lg text-white">OpsAgent</span>
          </div>

          <p className="text-neutral-500 text-sm">
            © 2026 OpsAgent Inc. All rights reserved.
          </p>

          <div className="flex gap-6">
            <a href="#" className="text-neutral-500 hover:text-white transition-colors text-sm">Twitter</a>
            <a href="#" className="text-neutral-500 hover:text-white transition-colors text-sm">GitHub</a>
            <a href="#" className="text-neutral-500 hover:text-white transition-colors text-sm">Discord</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
