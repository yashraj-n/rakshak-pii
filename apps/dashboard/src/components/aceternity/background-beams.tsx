"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function BackgroundBeams({ className }: { className?: string }) {
  const [mounted, setMounted] = React.useState(false);
  useEffect(() => setMounted(true), []);

  const beams = React.useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    id: i,
    delay: i * 0.8,
    duration: 4 + Math.random() * 4,
    x: 10 + (i * 15) + Math.random() * 10,
  })), []);

  if (!mounted) return null;

  return (
    <div
      className={cn(
        "absolute inset-0 overflow-hidden pointer-events-none",
        className
      )}
    >
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id="beam-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(99,102,241,0)" />
            <stop offset="50%" stopColor="rgba(99,102,241,0.3)" />
            <stop offset="100%" stopColor="rgba(99,102,241,0)" />
          </linearGradient>
        </defs>
        {beams.map((beam) => (
          <motion.line
            key={beam.id}
            x1={`${beam.x}%`}
            y1="-10%"
            x2={`${beam.x}%`}
            y2="110%"
            stroke="url(#beam-gradient)"
            strokeWidth="1"
            initial={{ opacity: 0, pathLength: 0 }}
            animate={{
              opacity: [0, 0.5, 0],
              pathLength: [0, 1],
            }}
            transition={{
              duration: beam.duration,
              delay: beam.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </svg>
      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-3xl" />
    </div>
  );
}
