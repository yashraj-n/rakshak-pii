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
        className="inline-block px-1.5 py-0.5 rounded text-xs font-mono font-semibold"
        style={{
          background: "rgba(224, 82, 82, 0.12)",
          color: "#E05252",
        }}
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
      <div className="text-center py-16" style={{ color: "#9AA0A6" }}>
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
          className="rounded-xl p-4 transition-colors duration-200 gold-border-glow"
          style={{
            background: "#12141A",
            border: "1px solid rgba(42, 47, 58, 0.2)",
          }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{
                  background: "rgba(198, 168, 94, 0.1)",
                  color: "#C6A85E",
                }}
              >
                {item.employeeInitials}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: "#EDEDED" }}>
                  {item.employeeName}
                </p>
                <p className="text-[10px]" style={{ color: "#9AA0A6" }}>
                  {item.timestamp}
                </p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={cn("text-[10px] font-medium uppercase tracking-wider")}
              style={{
                background: item.type === "paste" ? "rgba(224, 184, 76, 0.1)" : "rgba(74, 144, 226, 0.1)",
                color: item.type === "paste" ? "#E0B84C" : "#4A90E2",
                border: `1px solid ${item.type === "paste" ? "rgba(224, 184, 76, 0.2)" : "rgba(74, 144, 226, 0.2)"}`,
              }}
            >
              {item.type}
            </Badge>
          </div>
          <div
            className="rounded-lg px-3 py-2.5 text-sm leading-relaxed"
            style={{
              background: "rgba(26, 29, 36, 0.5)",
              color: "#9AA0A6",
            }}
          >
            {highlightRedacted(item.redactedText)}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
