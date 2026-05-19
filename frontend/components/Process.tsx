"use client";
import { motion } from "framer-motion";
import {
  ScanEye,
  CloudRain,
  LockKeyhole,
  CheckCircle2,
  Wallet
} from "lucide-react";

/**
 * Animated Flow Line (SVG)
 * Draws a line connecting two points
 */
const FlowLine = () => {
  return (
    <svg className="absolute top-[2.5rem] left-0 w-full h-[2px] overflow-visible hidden md:block">
      <line x1="0" y1="0" x2="100%" y2="0" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="4 4" />

      {/* Moving Pulse */}
      <motion.circle
        r="3"
        fill="#3B82F6"
        initial={{ cx: "0%" }}
        animate={{ cx: "100%" }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        cy="0"
      />
    </svg>
  )
}

const steps = [
  {
    step: "01",
    title: "Monitor",
    desc: "Inventory drops below threshold.",
    icon: <ScanEye className="w-5 h-5 text-blue-400" />
  },
  {
    step: "02",
    title: "Predict",
    desc: "AI foresees delay risks.",
    icon: <CloudRain className="w-5 h-5 text-purple-400" />
  },
  {
    step: "03",
    title: "Lock",
    desc: "Escrow secures funds.",
    icon: <LockKeyhole className="w-5 h-5 text-emerald-400" />
  },
  {
    step: "04",
    title: "Verify",
    desc: "Computer Vision check.",
    icon: <CheckCircle2 className="w-5 h-5 text-yellow-400" />
  },
  {
    step: "05",
    title: "Settle",
    desc: "Instant payment release.",
    icon: <Wallet className="w-5 h-5 text-indigo-400" />
  }
];

export default function Process() {
  return (
    <section id="process" className="py-32 relative z-10">
      <div className="max-w-6xl mx-auto px-6">

        <div className="text-center mb-24">
          <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 mb-6">
            Autonomous Workflow
          </h2>
          <p className="text-neutral-400 text-lg">
            From stock alert to final payment in milliseconds.
          </p>
        </div>

        <div className="relative">

          {/* Connecting Beam */}
          <FlowLine />

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-12 relative z-10">
            {steps.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
                className="flex flex-row md:flex-col items-center gap-6 md:gap-4 md:text-center w-full md:w-auto group"
              >
                {/* Circle */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border border-white/10 bg-[#09090b] flex items-center justify-center group-hover:border-blue-500/50 group-hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] transition-all duration-300 z-10 relative">
                    <div className="bg-white/5 p-3 rounded-full">
                      {item.icon}
                    </div>
                  </div>
                  {/* Pulse Effect Background */}
                  <div className="absolute inset-0 rounded-full bg-blue-500/0 group-hover:bg-blue-500/10 scale-150 transition-all duration-500 -z-10" />
                </div>

                {/* Connector (Mobile) */}
                {i !== steps.length - 1 && (
                  <div className="absolute left-[2.5rem] top-[5rem] w-0.5 h-[3rem] bg-white/10 md:hidden" />
                )}

                {/* Text */}
                <div className="text-left md:text-center">
                  <span className="text-xs font-mono text-blue-500/80 mb-1 block">
                    STEP {item.step}
                  </span>
                  <h4 className="font-bold text-lg text-white mb-1">
                    {item.title}
                  </h4>
                  <p className="text-sm text-neutral-500 max-w-[150px] mx-auto leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}