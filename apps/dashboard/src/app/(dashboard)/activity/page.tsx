"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

interface ThreatActivity {
  id: string;
  employeeName: string;
  employeeInitials: string;
  action: string;
  detectionType: string;
  riskLevel: RiskLevel;
  status: "Blocked" | "Allowed";
  time: string;
  payload: string;
  riskScore: number;
  protocol: string;
}

const mockActivities: ThreatActivity[] = [
  {
    id: "1",
    employeeName: "Sarah Chen",
    employeeInitials: "SC",
    action: "Paste",
    detectionType: "SSN / Contact Info",
    riskLevel: "HIGH",
    status: "Blocked",
    time: "Today, 2:34 PM",
    payload: "My SSN is [REDACTED] and email [REDACTED]",
    riskScore: 92,
    protocol: "SSN / CONTACT INFO_PATTERN_MATCH",
  },
  {
    id: "2",
    employeeName: "James Wilson",
    employeeInitials: "JW",
    action: "Typing",
    detectionType: "Financial (PCI)",
    riskLevel: "HIGH",
    status: "Blocked",
    time: "Today, 2:26 PM",
    payload: "Credit card: [REDACTED] ends in 4921",
    riskScore: 88,
    protocol: "PCI_DSS_CREDIT_CARD_MATCH",
  },
  {
    id: "3",
    employeeName: "Priya Patel",
    employeeInitials: "PP",
    action: "Paste",
    detectionType: "Personal Contact",
    riskLevel: "LOW",
    status: "Allowed",
    time: "Today, 2:19 PM",
    payload: "Contact at [REDACTED] or [REDACTED]",
    riskScore: 15,
    protocol: "CONTACT_INFO_STANDARD",
  },
  {
    id: "4",
    employeeName: "Marcus Brown",
    employeeInitials: "MB",
    action: "Typing",
    detectionType: "Driver License",
    riskLevel: "MEDIUM",
    status: "Blocked",
    time: "Today, 2:02 PM",
    payload: "License DL-[REDACTED]",
    riskScore: 65,
    protocol: "DMV_LICENSE_PATTERN",
  },
];

const RiskBadge = ({ riskLevel }: { riskLevel: RiskLevel }) => {
  const styles = {
    HIGH: "text-red-500 bg-red-500/10 border-red-500/20",
    MEDIUM: "text-orange-500 bg-orange-500/10 border-orange-500/20",
    LOW: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  };
  return (
    <span className={cn("px-2 py-0.5 text-xs font-bold border rounded uppercase", styles[riskLevel])}>
      {riskLevel}
    </span>
  );
};

const StatusDot = ({ status }: { status: "Blocked" | "Allowed" }) => {
  const color = status === "Blocked" ? "bg-red-500" : "bg-green-500";
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-1.5 h-1.5 rounded-full", color)} />
      <span className="font-medium text-on-surface">{status}</span>
    </div>
  );
};

export default function ActivityPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filteredActivities = mockActivities.filter((activity) => {
    if (filter === "all") return true;
    if (filter === "typed") return activity.action === "Typing";
    if (filter === "pasted") return activity.action === "Paste";
    return true;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="px-8 py-6 space-y-6 w-full max-w-7xl mx-auto font-sans">
      {/* Header area structured like the Security Dashboard UI */}
      {/* Analytics Section */}
      <div className="space-y-4 mb-10">
        <h2 className="text-3xl font-bold tracking-tight text-on-surface">Activity Analytics</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          {/* Activity Trends SVG */}
          <div className="lg:col-span-3 bg-surface-container p-6 rounded-xl border border-outline-variant/5">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">Activity Trends</h3>
                <p className="text-xs text-on-surface-variant mt-1">Typed vs Pasted interactions (7-Day window)</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-primary"></span>Typed</div>
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-tertiary"></span>Pasted</div>
              </div>
            </div>

            <div className="h-48 w-full relative">
              <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                {/* System Line */}
                <path
                  d="M0,150 C100,120 150,180 250,100 C350,20 400,100 500,80"
                  fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round"
                  className="animate-[dash_3s_ease-out_forwards] drop-shadow-[0_0_8px_rgba(112,115,255,0.3)]"
                  style={{ strokeDasharray: 800, strokeDashoffset: 800 }}
                />

                {/* User Line (Dotted) */}
                <path
                  d="M0,170 C100,140 180,150 250,130 C350,100 400,130 500,120"
                  fill="none" stroke="var(--color-tertiary)" strokeWidth="1.5" strokeDasharray="4 4"
                  className="animate-[dash_3s_ease-out_forwards] opacity-60"
                  style={{ strokeDasharray: 800, strokeDashoffset: 800 }}
                />

                {/* Highlight Point */}
                <g className="animate-fade-in" style={{ animationDelay: "1s", animationFillMode: "both" }}>
                  <circle cx="250" cy="100" r="4" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
                  <circle cx="250" cy="100" r="8" fill="var(--color-primary)" className="opacity-20 animate-pulse" />
                  <rect x="200" y="40" width="100" height="40" rx="4" fill="var(--color-surface-container-highest)" stroke="var(--color-outline-variant)" strokeOpacity="0.2" />
                  <text x="250" y="55" textAnchor="middle" className="text-[8px] fill-on-surface-variant font-bold uppercase tracking-wider">Friday 12 Oct</text>
                  <text x="250" y="70" textAnchor="middle" className="text-[10px] fill-on-surface font-bold">{filteredActivities.length} actions</text>
                </g>

                {/* X Axis labels */}
                <text x="0" y="195" className="text-[10px] fill-on-surface-variant">06 OCT</text>
                <text x="125" y="195" textAnchor="middle" className="text-[10px] fill-on-surface-variant">08 OCT</text>
                <text x="250" y="195" textAnchor="middle" className="text-[10px] fill-on-surface-variant">10 OCT</text>
                <text x="375" y="195" textAnchor="middle" className="text-[10px] fill-on-surface-variant">12 OCT</text>
                <text x="500" y="195" textAnchor="end" className="text-[10px] fill-on-surface-variant">14 OCT</text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Enterprise Threat Logs</h1>
          <p className="text-sm text-on-surface-variant mt-1.5">
            Monitor and review data leakage attempts and redaction events across environments.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 p-1 mb-8">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-surface-container border border-outline-variant/10 px-3 py-2 rounded-lg text-sm w-48 text-on-surface-variant font-medium outline-none focus:ring-2 focus:ring-primary/40 focus:border-transparent drop-shadow-sm cursor-pointer hover:bg-surface-container-high transition-colors"
        >
          <option value="all">All Activities</option>
          <option value="typed">Typing Events</option>
          <option value="pasted">Paste Events</option>
        </select>
      </div>

      {/* Table Structure */}
      <div className="mt-4">
        {/* Table Header */}
        <div className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-3 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline-variant/20">
          <div>USER</div>
          <div>ACTION</div>
          <div>DETECTION TYPE</div>
          <div>RISK LEVEL</div>
          <div>STATUS</div>
          <div>TIME</div>
        </div>

        {/* Table Body */}
        <div className="flex flex-col">
          {filteredActivities.map((activity) => {
            const isExpanded = expandedId === activity.id;
            const borderColor =
              activity.riskLevel === "HIGH" ? "border-red-500" :
                activity.riskLevel === "MEDIUM" ? "border-orange-500" :
                  "border-blue-500";

            return (
              <div
                key={activity.id}
                className={cn(
                  "border-l-4 group transition-colors",
                  borderColor,
                  isExpanded ? "bg-surface-container" : "border-b border-outline-variant/5 hover:bg-surface-container-low/50"
                )}
              >
                {/* Main Row */}
                <div
                  className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-4 items-center text-sm cursor-pointer"
                  onClick={() => toggleExpand(activity.id)}
                >
                  {/* USER */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface">
                      {activity.employeeInitials}
                    </div>
                    <span className="font-semibold text-on-surface">{activity.employeeName}</span>
                  </div>

                  {/* ACTION */}
                  <div className="text-on-surface-variant">{activity.action}</div>

                  {/* DETECTION TYPE */}
                  <div className="text-on-surface-variant">{activity.detectionType}</div>

                  {/* RISK LEVEL */}
                  <div><RiskBadge riskLevel={activity.riskLevel} /></div>

                  {/* STATUS */}
                  <div><StatusDot status={activity.status} /></div>

                  {/* TIME */}
                  <div className="text-on-surface-variant">{activity.time}</div>
                </div>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2">
                    <div className="bg-surface-container-lowest border border-outline-variant/10 rounded-lg p-5 flex flex-col md:flex-row gap-8">
                      {/* Payload Section */}
                      <div className="flex-1 space-y-2">
                        <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">CAPTURED DATA PAYLOAD</div>
                        <div className="font-mono text-sm bg-surface-container-low p-4 rounded border border-outline-variant/10 text-on-surface-variant break-all">
                          {/* Rendering the text with a [REDACTED] highlighter style */}
                          {activity.payload.split("[REDACTED]").map((segment, i, arr) => (
                            <React.Fragment key={i}>
                              {segment}
                              {i !== arr.length - 1 && (
                                <span className="inline-block bg-primary/20 text-primary px-1.5 py-0.5 rounded text-xs font-bold mx-1 align-middle">[REDACTED]</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      {/* Assessment Section */}
                      <div className="md:w-64 space-y-6">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">RISK ASSESSMENT</div>
                          <div className={cn(
                            "text-3xl font-bold tracking-tighter",
                            activity.riskLevel === "HIGH" ? "text-red-500" :
                              activity.riskLevel === "MEDIUM" ? "text-orange-500" :
                                "text-blue-500"
                          )}>
                            {activity.riskScore}/<span className="text-on-surface-variant/50">100</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">DETECTION PROTOCOL</div>
                          <div className="text-xs font-bold text-on-surface uppercase opacity-80 break-words">
                            {activity.protocol}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
