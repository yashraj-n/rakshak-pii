"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ShinyText({ 
  text, 
  className 
}: { 
  text: string; 
  className?: string; 
}) {
  return (
    <motion.span
      className={cn("bg-clip-text text-transparent bg-gradient-to-r from-gray-300 via-white to-gray-300 relative inline-block", className)}
      style={{ backgroundSize: "200% 100%" }}
      animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
    >
      {text}
    </motion.span>
  );
}
