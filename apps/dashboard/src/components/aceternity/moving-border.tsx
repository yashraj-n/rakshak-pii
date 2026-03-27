"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function MovingBorder({
  children,
  duration = 3000,
  className,
  containerClassName,
  borderClassName,
  as: Component = "button",
  ...otherProps
}: {
  children: React.ReactNode;
  duration?: number;
  className?: string;
  containerClassName?: string;
  borderClassName?: string;
  as?: React.ElementType;
  [key: string]: unknown;
}) {
  return (
    <Component
      className={cn(
        "relative h-10 overflow-hidden rounded-xl p-[1px] group",
        containerClassName
      )}
      {...otherProps}
    >
      {/* Rotating border gradient */}
      <div className="absolute inset-0 rounded-xl overflow-hidden">
        <motion.div
          className={cn(
            "absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0_340deg,#6366f1_360deg)]",
            borderClassName
          )}
          animate={{ rotate: 360 }}
          transition={{
            duration: duration / 1000,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
      {/* Inner content */}
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center rounded-[11px] bg-background px-4 py-2 text-sm font-medium",
          className
        )}
      >
        {children}
      </div>
    </Component>
  );
}
