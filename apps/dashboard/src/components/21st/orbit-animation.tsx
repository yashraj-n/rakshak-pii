"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ShieldCheck, Database, Cpu, Eye, Wifi, Lock } from "lucide-react";

interface OrbitAnimationProps {
  className?: string;
  size?: number;
}

const orbitNodes = [
  { icon: Database, label: "PII Store", delay: 0, color: "#E05252" },
  { icon: Cpu, label: "NLP Engine", delay: 1, color: "#C6A85E" },
  { icon: Eye, label: "Monitor", delay: 2, color: "#4A90E2" },
  { icon: Wifi, label: "Edge Node", delay: 3, color: "#3FAF7A" },
  { icon: Lock, label: "Encrypt", delay: 4, color: "#E0B84C" },
];

export function OrbitAnimation({ className, size = 320 }: OrbitAnimationProps) {
  const radius = size * 0.38;
  const nodeSize = 40;

  return (
    <div
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {/* Orbit rings */}
      {[0.6, 0.8, 1].map((scale, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: size * scale,
            height: size * scale,
            borderColor: `rgba(198, 168, 94, ${0.06 + i * 0.03})`,
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 30 + i * 10,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}

      {/* Central shield */}
      <motion.div
        className="absolute z-10 flex items-center justify-center rounded-2xl"
        style={{
          width: 64,
          height: 64,
          background: "rgba(198, 168, 94, 0.12)",
          border: "1px solid rgba(198, 168, 94, 0.25)",
          boxShadow: "0 0 40px -8px rgba(198, 168, 94, 0.3)",
        }}
        animate={{
          boxShadow: [
            "0 0 40px -8px rgba(198, 168, 94, 0.3)",
            "0 0 60px -4px rgba(198, 168, 94, 0.5)",
            "0 0 40px -8px rgba(198, 168, 94, 0.3)",
          ],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <ShieldCheck className="w-8 h-8 text-[#C6A85E]" />
      </motion.div>

      {/* Orbiting nodes */}
      {orbitNodes.map((node, i) => {
        const angle = (i / orbitNodes.length) * Math.PI * 2;
        const centerX = size / 2 - nodeSize / 2;
        const centerY = size / 2 - nodeSize / 2;

        return (
          <motion.div
            key={node.label}
            className="absolute z-20"
            style={{
              width: nodeSize,
              height: nodeSize,
              left: centerX,
              top: centerY,
            }}
            animate={{
              x: [
                Math.cos(angle) * radius,
                Math.cos(angle + Math.PI * 2) * radius,
              ],
              y: [
                Math.sin(angle) * radius,
                Math.sin(angle + Math.PI * 2) * radius,
              ],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
              delay: node.delay * 0.5,
            }}
          >
            <motion.div
              className="w-full h-full rounded-xl flex items-center justify-center relative group cursor-default"
              style={{
                background: `${node.color}15`,
                border: `1px solid ${node.color}30`,
              }}
              whileHover={{ scale: 1.2 }}
            >
              <node.icon
                className="w-5 h-5"
                style={{ color: node.color }}
              />
              {/* Tooltip */}
              <div
                className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-[9px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                style={{ color: node.color }}
              >
                {node.label}
              </div>
            </motion.div>
          </motion.div>
        );
      })}

      {/* Connection beams */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.15 }}
      >
        <defs>
          <radialGradient id="orbit-glow">
            <stop offset="0%" stopColor="#C6A85E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C6A85E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius * 0.3}
          fill="url(#orbit-glow)"
        />
      </svg>
    </div>
  );
}
