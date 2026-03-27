"use client";

import React from "react";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";
import { CountUp } from "@/components/reactbits/count-up";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  className?: string;
}

export function StatCard({ title, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <SpotlightCard className={cn("p-5", className)}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
            {title}
          </p>
          <p className="text-3xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
            {typeof value === "number" || !isNaN(Number(value)) ? (
              <CountUp to={Number(value)} />
            ) : (
              value
            )}
          </p>
          {trend && (
            <div
              className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: trend.positive ? "rgba(63, 175, 122, 0.1)" : "rgba(224, 82, 82, 0.1)",
                color: trend.positive ? "#3FAF7A" : "#E05252",
              }}
            >
              <span>{trend.positive ? "↑" : "↓"}</span>
              {trend.value}
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: "rgba(198, 168, 94, 0.1)",
            border: "1px solid rgba(198, 168, 94, 0.15)",
          }}
        >
          <Icon className="w-5 h-5" style={{ color: "#C6A85E" }} />
        </div>
      </div>
    </SpotlightCard>
  );
}
