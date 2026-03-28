"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PulseDotProps {
  color?: string;
  size?: number;
  className?: string;
}

export function PulseDot({
  color = "#3FAF7A",
  size = 8,
  className,
}: PulseDotProps) {
  return (
    <span
      className={cn("relative inline-flex", className)}
      style={{ width: size, height: size }}
    >
      {/* Outer pulse ring */}
      <span
        className="absolute inset-0 rounded-full animate-ping"
        style={{
          backgroundColor: color,
          opacity: 0.4,
          animationDuration: "2s",
        }}
      />
      {/* Middle glow ring */}
      <span
        className="absolute rounded-full"
        style={{
          inset: `-${size * 0.25}px`,
          backgroundColor: color,
          opacity: 0.1,
          filter: `blur(${size * 0.5}px)`,
        }}
      />
      {/* Core dot */}
      <span
        className="relative inline-flex rounded-full w-full h-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}
