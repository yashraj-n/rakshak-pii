"use client";

import React, { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export function CountUp({ 
  to, 
  duration = 2, 
  className 
}: { 
  to: number; 
  duration?: number; 
  className?: string; 
}) {
  const spring = useSpring(0, { duration: duration * 1000, bounce: 0 });
  const display = useTransform(spring, (current) => Math.floor(current).toLocaleString());

  useEffect(() => {
    spring.set(to);
  }, [spring, to]);

  return <motion.span className={className}>{display}</motion.span>;
}
