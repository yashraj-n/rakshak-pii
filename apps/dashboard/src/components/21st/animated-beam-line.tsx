"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedBeamLineProps {
  className?: string;
  color?: string;
  particleColor?: string;
  duration?: number;
  delay?: number;
  direction?: "horizontal" | "vertical";
}

export function AnimatedBeamLine({
  className,
  color = "rgba(198, 168, 94, 0.15)",
  particleColor = "#C6A85E",
  duration = 3,
  delay = 0,
  direction = "horizontal",
}: AnimatedBeamLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  const isHorizontal = direction === "horizontal";

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden",
        isHorizontal ? "w-full h-px" : "h-full w-px",
        className
      )}
      style={{ background: color }}
    >
      {isInView && (
        <motion.div
          className="absolute rounded-full"
          style={{
            background: particleColor,
            boxShadow: `0 0 8px ${particleColor}, 0 0 20px ${particleColor}40`,
            ...(isHorizontal
              ? { width: 40, height: 3, top: -1 }
              : { width: 3, height: 40, left: -1 }),
          }}
          initial={isHorizontal ? { left: "-10%" } : { top: "-10%" }}
          animate={isHorizontal ? { left: "110%" } : { top: "110%" }}
          transition={{
            duration,
            delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      )}
    </div>
  );
}

/**
 * Animated connection line between steps — three nodes connected by beam lines
 */
export function AnimatedPipeline({
  steps,
  className,
}: {
  steps: { icon: React.ElementType; label: string; color: string }[];
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-0 w-full", className)}>
      {steps.map((step, i) => (
        <React.Fragment key={step.label}>
          {/* Node */}
          <motion.div
            className="flex flex-col items-center gap-2 shrink-0"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.3, duration: 0.4 }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{
                background: `${step.color}15`,
                border: `1px solid ${step.color}30`,
              }}
            >
              <step.icon className="w-5 h-5" style={{ color: step.color }} />
            </div>
            <span
              className="text-[9px] font-bold uppercase tracking-widest"
              style={{ color: step.color }}
            >
              {step.label}
            </span>
          </motion.div>

          {/* Beam connector */}
          {i < steps.length - 1 && (
            <div className="flex-1 mx-2">
              <AnimatedBeamLine
                delay={i * 0.8 + 0.5}
                duration={2}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
