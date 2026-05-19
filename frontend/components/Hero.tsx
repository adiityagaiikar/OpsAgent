"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionTemplate,
  useMotionValue,
  AnimatePresence
} from "framer-motion";
import {
  ArrowRight,
  Command,
  Zap,
  Activity,
  Box,
  Lock
} from "lucide-react";

/**
 * SPOTLIGHT TEXT EFFECT
 * Tracks mouse and reveals a gradient mask over the text.
 */
function SpotlightText({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`group relative flex items-center justify-center overflow-hidden ${className}`}
    >
      <div className="pointer-events-none relative z-10 mix-blend-difference text-white">
        {children}
      </div>
      <motion.div
        className="pointer-events-none absolute -inset-[100%] opacity-0 group-hover:opacity-100 transition duration-500"
        style={{
          background: useMotionTemplate`
                        radial-gradient(
                            650px circle at ${mouseX}px ${mouseY}px,
                            rgba(255,255,255,0.15),
                            transparent 80%
                        )
                    `,
        }}
      />
    </div>
  );
}

/**
 * STAGGERED TEXT REVEAL
 * Splits text into characters (or words) and animates them in.
 */
const StaggerText = ({ text, className = "" }: { text: string, className?: string }) => {
  // Split text into words to preserve spaces, then chars? Or just use words for a cleaner "Linear" look.
  // Let's do words for better readability on big titles.
  const words = text.split(" ");

  return (
    <span className={`inline-block whitespace-pre-wrap ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block whitespace-nowrap overflow-hidden">
          <motion.span
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.5,
              ease: [0.33, 1, 0.68, 1], // Cubic bezier for "snap" feeling
              delay: i * 0.1
            }}
            className="inline-block mr-[0.2em]"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}


/**
 * 3D TILT CARD (Enhanced)
 * Now with internal state and reflection.
 */
const TiltCard = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct * 200);
    y.set(yPct * 200);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className="relative w-full max-w-3xl mx-auto mt-16 perspective-1000"
    >
      <div className="relative h-[400px] w-full rounded-xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl overflow-hidden group">

        {/* Fake UI Header */}
        <div className="absolute top-0 w-full h-10 border-b border-white/5 flex items-center px-4 gap-2 bg-white/5">
          <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
          <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
          <div className="ml-4 flex items-center gap-2 px-3 py-1 rounded bg-black/40 border border-white/5">
            <Lock className="w-3 h-3 text-white/40" />
            <span className="text-[10px] text-white/40 font-mono">secure.opsagent.ai</span>
          </div>
        </div>

        {/* Dashboard Grid Content */}
        <div className="p-6 pt-16 grid grid-cols-3 gap-4 h-full">

          {/* Widget 1: REALTIME GRAPH */}
          <div className="col-span-2 row-span-2 rounded-lg border border-white/5 bg-white/5 p-5 flex flex-col gap-4 relative overflow-hidden group/widget">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Inventory Health</div>
                <div className="text-3xl font-bold text-white mt-1">98.4%</div>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Activity className="w-4 h-4 text-green-400" />
              </div>
            </div>

            {/* Animated Chart */}
            <div className="h-full w-full flex items-end gap-1 mt-auto">
              {[35, 60, 45, 75, 55, 85, 70, 95, 60, 80].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: "20%" }}
                  animate={{ height: [`${h}%`, `${Math.max(20, h - 10)}%`, `${h}%`] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
                  className="flex-1 bg-gradient-to-t from-green-500/10 to-green-500/40 hover:from-green-500/30 hover:to-green-500/60 transition-colors rounded-t-[1px]"
                />
              ))}
            </div>
          </div>

          {/* Widget 2: ACTIVE STATUS */}
          <div className="rounded-lg border border-white/5 bg-white/5 p-4 relative overflow-hidden group/widget">
            <div className="absolute inset-0 bg-blue-500/5 group-hover/widget:bg-blue-500/10 transition-colors" />
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="p-2 bg-blue-500/20 w-fit rounded-lg"><Box className="w-4 h-4 text-blue-400" /></div>
              <div>
                <div className="text-2xl font-bold text-white">Active</div>
                <div className="text-xs text-blue-300">System Online</div>
              </div>
            </div>
          </div>

          {/* Widget 3: ACTION BUTTON */}
          <div className="rounded-lg border border-white/5 bg-gradient-to-br from-white/5 to-white/0 p-4 flex items-center justify-center group-hover:bg-white/10 transition-all cursor-pointer hover:border-yellow-500/30">
            <div className="text-center">
              <div className="mx-auto w-10 h-10 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <Zap className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-xs font-medium text-neutral-300">Run Scan</div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};


// --- Main Hero Component ---

interface HeroProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export default function Hero({ onOpenAuth }: HeroProps) {
  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden">

      {/* Ambient background is now handled by Global Starfield in page.tsx */}

      <div className="z-10 w-full max-w-6xl px-4 flex flex-col items-center pt-20">

        {/* Top Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "backOut" }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-[11px] font-medium tracking-wide text-neutral-300 backdrop-blur-md mb-6 hover:bg-white/10 transition-colors cursor-default shadow-[0_0_15px_-3px_rgba(255,255,255,0.1)]"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="opacity-80">v2.4 SYSTEM ONLINE</span>
        </motion.div>

        {/* Main Heading with Staggered Reveal */}
        <div className="text-center mb-6 relative">
          <h1 className="text-5xl md:text-8xl font-bold tracking-tight text-white/90">
            <StaggerText text="Automate Logic." />
          </h1>
          <h1 className="text-5xl md:text-8xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-white bg-clip-text text-transparent pb-4">
            <StaggerText text="Scale Vision." />
          </h1>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center text-lg md:text-xl text-neutral-400 max-w-xl mx-auto leading-relaxed mb-10"
        >
          OpsAgent turns messy data into clear decisions.
          <br className="hidden md:block" />
          The operating system for modern business.
        </motion.p>


        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex flex-col sm:flex-row items-center gap-4 z-20"
        >
          <button 
            onClick={() => onOpenAuth('signup')}
            className="relative group overflow-hidden pl-6 pr-8 py-3 rounded-full bg-white text-black font-medium text-sm transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="flex items-center gap-2">
              Start Automation <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          <button className="px-8 py-3 rounded-full text-sm font-medium text-neutral-400 hover:text-white transition-colors flex items-center gap-2 group border border-transparent hover:border-white/10 hover:bg-white/5">
            <div className="p-1 rounded bg-white/10 group-hover:bg-white/20 transition-colors">
              <Command className="w-3 h-3" />
            </div>
            <span>Documentation</span>
          </button>
        </motion.div>

        {/* 3D Dashboard Preview */}
        <TiltCard />

      </div>
    </section>
  );
}