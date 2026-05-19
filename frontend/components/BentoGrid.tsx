"use client";

import React from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  Box,
  BrainCircuit,
  ShieldCheck,
  ScanLine,
  ArrowUpRight,
} from "lucide-react";

/**
 * FEATURE CARD WITH HOVER BORDER
 */
function FeatureCard({ title, description, icon, className = "", children }: { title: string, description: string, icon: React.ReactNode, className?: string, children?: React.ReactNode }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={`group relative border border-white/10 rounded-xl bg-[#0a0a0a] overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
    >
      {/* Glowing Border Follower */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
                        radial-gradient(
                            650px circle at ${mouseX}px ${mouseY}px,
                            rgba(255, 255, 255, 0.15),
                            transparent 80%
                        )
                    `
        }}
      />

      {/* Inner Content */}
      <div className="relative h-full p-6 flex flex-col justify-between z-10">
        <div>
          <div className="mb-4 p-3 bg-white/5 rounded-lg w-fit backdrop-blur-sm border border-white/5">
            {icon}
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
          <p className="text-neutral-400 leading-relaxed text-sm">{description}</p>
        </div>

        {/* Visual/Child Content Area */}
        <div className="mt-8 flex-1 w-full min-h-[100px] rounded-lg bg-black/50 border border-white/5 overflow-hidden relative">
          {children}
        </div>

        {/* Arrow Icon */}
        <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1 group-hover:-translate-y-1">
          <ArrowUpRight className="w-5 h-5 text-white/50" />
        </div>
      </div>
    </div>
  );
}

// --- Content Visuals ---

const InventoryVisual = () => (
  <div className="w-full h-full p-4 flex items-end gap-1">
    {[40, 70, 50, 90, 60, 80, 50, 70].map((h, i) => (
      <motion.div
        key={i}
        animate={{ height: [`${h}%`, `${h - 20}%`, `${h}%`] }}
        transition={{ duration: 2 + i * 0.2, repeat: Infinity, ease: "easeInOut" }}
        className="flex-1 bg-blue-500/40 rounded-t-sm"
      />
    ))}
  </div>
)

const AiVisual = () => (
  <div className="w-full h-full relative flex items-center justify-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      className="w-20 h-20 rounded-full border border-purple-500/30 border-dashed"
    />
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      className="absolute w-28 h-28 rounded-full border border-purple-500/10"
    />
    <BrainCircuit className="absolute w-8 h-8 text-purple-400" />
    {/* Scanning Line */}
    <motion.div
      animate={{ top: ["0%", "100%", "0%"] }}
      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      className="absolute left-0 right-0 h-px bg-purple-400/50 shadow-[0_0_10px_2px_rgba(168,85,247,0.5)]"
    />
  </div>
)

const EscrowVisual = () => (
  <div className="w-full h-full flex items-center justify-center relative">
    <div className="w-16 h-24 border-2 border-emerald-500/30 rounded-lg flex flex-col items-center justify-center">
      <div className="w-8 h-8 rounded-full bg-emerald-500/20 mb-2" />
    </div>
    <motion.div
      initial={{ scale: 1.2, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1, repeat: Infinity, repeatDelay: 1 }}
      className="absolute"
    >
      <ShieldCheck className="w-10 h-10 text-emerald-400" />
    </motion.div>
  </div>
)

const VisionVisual = () => (
  <div className="w-full h-full relative overflow-hidden bg-yellow-900/5">
    <ScanLine className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-yellow-500/20" />
    {/* Identifying Boxes */}
    <motion.div
      animate={{ opacity: [0, 1, 0], scale: [0.9, 1, 0.9] }}
      transition={{ duration: 2, repeat: Infinity }}
      className="absolute top-4 left-4 w-10 h-10 border border-yellow-400/50 rounded"
    />
    <motion.div
      animate={{ opacity: [0, 1, 0], scale: [0.9, 1, 0.9] }}
      transition={{ duration: 2, delay: 1, repeat: Infinity }}
      className="absolute bottom-6 right-8 w-14 h-8 border border-yellow-400/50 rounded"
    />
  </div>
)


export default function BentoGrid() {
  return (
    <section id="features" className="py-24 relative z-10">

      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Core Capabilities
          </h2>
          <p className="text-neutral-400 text-lg max-w-2xl">
            Everything you need to run an autonomous supply chain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[400px]">

          <FeatureCard
            title="Real-time Inventory"
            description="Live accurate tracking with threshold alerts."
            icon={<Box className="w-6 h-6 text-blue-400" />}
            className="md:col-span-1"
          >
            <InventoryVisual />
          </FeatureCard>

          <FeatureCard
            title="AI Predictions"
            description="Machine learning models analyze weather and traffic to predict delivery delays before they happen."
            icon={<BrainCircuit className="w-6 h-6 text-purple-400" />}
            className="md:col-span-2"
          >
            <AiVisual />
          </FeatureCard>

          <FeatureCard
            title="Smart Escrow"
            description="Trustless payments locked in smart contracts until verification."
            icon={<ShieldCheck className="w-6 h-6 text-emerald-400" />}
            className="md:col-span-2"
          >
            <EscrowVisual />
          </FeatureCard>

          <FeatureCard
            title="Visual Verification"
            description="Computer vision counts items instantly."
            icon={<ScanLine className="w-6 h-6 text-yellow-400" />}
            className="md:col-span-1"
          >
            <VisionVisual />
          </FeatureCard>

        </div>
      </div>
    </section>
  );
}