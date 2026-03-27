"use client";

import React from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  employeeName: string;
  employeeInitials: string;
  timestamp: string;
  type: "paste" | "typing";
  originalText: string;
  redactedText: string;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
}

function highlightRedacted(text: string) {
  const parts = text.split(/(\[REDACTED\])/g);
  return parts.map((part, i) =>
    part === "[REDACTED]" ? (
      <span
        key={i}
        className="inline-block bg-red-500/15 text-red-400 px-1.5 py-0.5 rounded text-xs font-mono font-semibold"
      >
        [REDACTED]
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-sm">No activity recorded yet.</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      {activities.map((item) => (
        <motion.div
          key={item.id}
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-4 hover:bg-muted/20 transition-colors"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500/80 to-violet-600/80 flex items-center justify-center text-xs font-bold text-white">
                {item.employeeInitials}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.employeeName}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {item.timestamp}
                </p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={cn(
                "text-[10px] font-medium uppercase tracking-wider",
                item.type === "paste"
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                  : "bg-blue-500/10 text-blue-400 border-blue-500/20"
              )}
            >
              {item.type}
            </Badge>
          </div>
          <div className="bg-muted/30 rounded-lg px-3 py-2.5 text-sm leading-relaxed text-muted-foreground">
            {highlightRedacted(item.redactedText)}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
