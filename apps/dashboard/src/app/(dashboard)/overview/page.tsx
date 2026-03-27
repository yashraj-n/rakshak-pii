"use client";

import React from "react";
import { TextGenerateEffect } from "@/components/aceternity/text-generate-effect";
import { StatCard } from "@/components/dashboard/StatCard";
import { ActivityFeed, type ActivityItem } from "@/components/dashboard/ActivityFeed";
import { Users, Eye, UserCheck, AlertTriangle } from "lucide-react";
import { GridPattern } from "@/components/21st/grid-pattern";
import { BorderBeam } from "@/components/21st/border-beam";
import { ShinyText } from "@/components/reactbits/shiny-text";

const mockStats = [
  {
    title: "Total Employees",
    value: "24",
    icon: Users,
    trend: { value: "+3 this month", positive: true },
  },
  {
    title: "Redactions Today",
    value: "142",
    icon: Eye,
    trend: { value: "+12% vs yesterday", positive: true },
  },
  {
    title: "Active Employees",
    value: "18",
    icon: UserCheck,
    trend: { value: "75% online", positive: true },
  },
  {
    title: "Alerts Triggered",
    value: "3",
    icon: AlertTriangle,
    trend: { value: "2 resolved", positive: false },
  },
];

const mockRecentActivity: ActivityItem[] = [
  {
    id: "1",
    employeeName: "Sarah Chen",
    employeeInitials: "SC",
    timestamp: "2 minutes ago",
    type: "paste",
    originalText: "My SSN is 123-45-6789 and my email is sarah@personal.com",
    redactedText:
      "My SSN is [REDACTED] and my email is [REDACTED]",
  },
  {
    id: "2",
    employeeName: "James Wilson",
    employeeInitials: "JW",
    timestamp: "8 minutes ago",
    type: "typing",
    originalText: "Credit card: 4111-1111-1111-1111",
    redactedText: "Credit card: [REDACTED]",
  },
  {
    id: "3",
    employeeName: "Priya Patel",
    employeeInitials: "PP",
    timestamp: "15 minutes ago",
    type: "paste",
    originalText: "Contact me at +1-555-0123 or priya.patel@gmail.com",
    redactedText:
      "Contact me at [REDACTED] or [REDACTED]",
  },
  {
    id: "4",
    employeeName: "Marcus Brown",
    employeeInitials: "MB",
    timestamp: "32 minutes ago",
    type: "typing",
    originalText: "My driver's license number is D1234567",
    redactedText: "My driver's license number is [REDACTED]",
  },
  {
    id: "5",
    employeeName: "Emily Zhao",
    employeeInitials: "EZ",
    timestamp: "1 hour ago",
    type: "paste",
    originalText: "Address: 1234 Oak Street, Apt 5B, New York, NY 10001",
    redactedText: "Address: [REDACTED]",
  },
];

export default function OverviewPage() {
  return (
    <div className="space-y-8 relative pb-8">
      {/* Background Grid Pattern from 21st.dev */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/20 via-background to-background">
        <GridPattern
          className="opacity-50"
          width={60}
          height={60}
          strokeDasharray="4 4"
        />
      </div>

      {/* Greeting */}
      <TextGenerateEffect
        words="Good morning, Admin 👋"
        className="text-2xl lg:text-3xl"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {mockStats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <ShinyText text="Recent Activity Insights" />
          </h3>
          <a
            href="/activity"
            className="text-sm text-brand-400 hover:text-brand-300 transition-colors font-medium"
          >
            View all →
          </a>
        </div>
        
        {/* BorderBeam Container from 21st.dev */}
        <div className="relative rounded-xl bg-black/40 border border-white/5 backdrop-blur-sm overflow-hidden p-1 shadow-2xl">
          <BorderBeam duration={12} size={300} colorFrom="#06B6D4" colorTo="#A855F7" />
          <div className="relative z-10 bg-background/50 rounded-lg p-4">
            <ActivityFeed activities={mockRecentActivity} />
          </div>
        </div>
      </div>
    </div>
  );
}
