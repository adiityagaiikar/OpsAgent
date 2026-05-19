"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { useRef, useState } from "react";

const navLinks = [
  { name: "Features", href: "#features" },
  { name: "Process", href: "#process" },
  { name: "Pricing", href: "#" }, // Placeholder
];

/**
 * MAGNETIC BUTTON
 * Pulls towards the cursor slightly.
 */
function MagneticButton({ children, className = "", href }: { children: React.ReactNode, className?: string, href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current!.getBoundingClientRect();
    const center = { x: left + width / 2, y: top + height / 2 };
    const distance = { x: clientX - center.x, y: clientY - center.y };

    setPosition({ x: distance.x * 0.1, y: distance.y * 0.1 });
  }

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  }

  return (
    <motion.div
      animate={position}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
    >
      <Link
        ref={ref}
        href={href}
        className={className}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </Link>
    </motion.div>
  )
}


interface NavbarProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/10 backdrop-blur-md supports-[backdrop-filter]:bg-black/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform shadow-[0_0_20px_-5px_rgba(59,130,246,0.5)]">
            <span className="font-bold text-white text-xs">OA</span>
          </div>
          <span className="font-bold tracking-tighter text-xl text-white">OPSAGENT</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="relative text-sm font-medium transition-colors hover:text-white"
            >
              <span className={clsx(
                pathname === link.href ? "text-white" : "text-gray-400"
              )}>
                {link.name}
              </span>
              {pathname === link.href && (
                <motion.div
                  layoutId="navbar-indicator"
                  className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-4">
          <button onClick={() => onOpenAuth('login')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
            Log in
          </button>
          <MagneticButton href="#" className="">
             <button onClick={() => onOpenAuth('signup')} className="px-4 py-2 bg-white text-black text-sm font-bold rounded-lg hover:bg-gray-100 transition-all shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] hover:shadow-[0_0_25px_-5px_rgba(255,255,255,0.5)]">
               Sign up
             </button>
          </MagneticButton>
        </div>
      </div>
    </nav>
  );
}