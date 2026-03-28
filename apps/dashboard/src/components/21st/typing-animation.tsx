"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface TypingAnimationProps {
  text: string;
  speed?: number;
  delay?: number;
  cursor?: boolean;
  className?: string;
  onComplete?: () => void;
}

export function TypingAnimation({
  text,
  speed = 40,
  delay = 0,
  cursor = true,
  className,
  onComplete,
}: TypingAnimationProps) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const delayTimeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(delayTimeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;

    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setComplete(true);
        onComplete?.();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [started, text, speed, onComplete]);

  return (
    <span className={cn("inline-block", className)}>
      {displayed}
      {cursor && !complete && (
        <span className="inline-block w-[2px] h-[1em] ml-0.5 bg-current animate-pulse align-text-bottom" />
      )}
    </span>
  );
}
