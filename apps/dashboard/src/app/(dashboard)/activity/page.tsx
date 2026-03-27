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

const riskColorMap = {
  HIGH: "#E05252",
  MEDIUM: "#E0B84C",
  LOW: "#3FAF7A",
};

const RiskBadge = ({ riskLevel }: { riskLevel: RiskLevel }) => {
  const color = riskColorMap[riskLevel];
  return (
    <span
      className="px-2 py-0.5 text-xs font-bold border rounded uppercase"
      style={{
        color,
        background: `${color}12`,
        borderColor: `${color}30`,
      }}
    >
      {riskLevel}
    </span>
  );
};

const StatusDot = ({ status }: { status: "Blocked" | "Allowed" }) => {
  const color = status === "Blocked" ? "#E05252" : "#3FAF7A";
  return (
    <div className="flex items-center gap-2">
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      <span className="font-medium" style={{ color: "#EDEDED" }}>{status}</span>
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
    <div className="px-8 py-6 space-y-6 w-full max-w-7xl mx-auto">
      {/* Analytics Section */}
      <div className="space-y-4 mb-10">
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
          Activity Analytics
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          {/* Activity Trends SVG */}
          <div className="lg:col-span-3 surface-card p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "#EDEDED" }}>
                  Activity Trends
                </h3>
                <p className="text-xs mt-1" style={{ color: "#9AA0A6" }}>
                  Typed vs Pasted interactions (7-Day window)
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: "#C6A85E" }} />
                  <span style={{ color: "#9AA0A6" }}>Typed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: "#9AA0A6" }} />
                  <span style={{ color: "#9AA0A6" }}>Pasted</span>
                </div>
              </div>
            </div>

            <div className="h-48 w-full relative">
              <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                {/* Grid lines */}
                {[50, 100, 150].map((y) => (
                  <line key={y} x1="0" x2="500" y1={y} y2={y} stroke="#2A2F3A" strokeOpacity="0.3" strokeWidth="0.5" />
                ))}

                {/* Typed line — gold */}
                <path
                  d="M0,150 C100,120 150,180 250,100 C350,20 400,100 500,80"
                  fill="none" stroke="#C6A85E" strokeWidth="2" strokeLinecap="round"
                  className="animate-[dash_3s_ease-out_forwards]"
                  style={{ strokeDasharray: 800, strokeDashoffset: 800, filter: "drop-shadow(0 0 6px rgba(198, 168, 94, 0.25))" }}
                />

                {/* Pasted line — grey/monochrome */}
                <path
                  d="M0,170 C100,140 180,150 250,130 C350,100 400,130 500,120"
                  fill="none" stroke="#9AA0A6" strokeWidth="1.5" strokeDasharray="4 4"
                  className="animate-[dash_3s_ease-out_forwards]"
                  style={{ strokeDasharray: 800, strokeDashoffset: 800, opacity: 0.5 }}
                />

                {/* Highlight Point */}
                <g className="animate-fade-in" style={{ animationDelay: "1s", animationFillMode: "both" }}>
                  <circle cx="250" cy="100" r="4" fill="#0A0A0A" stroke="#C6A85E" strokeWidth="2" />
                  <circle cx="250" cy="100" r="8" fill="#C6A85E" className="opacity-15 animate-pulse" />
                  <rect x="200" y="40" width="100" height="40" rx="6" fill="#1A1D24" stroke="#2A2F3A" strokeOpacity="0.3" />
                  <text x="250" y="55" textAnchor="middle" className="text-[8px] font-bold uppercase tracking-wider" fill="#9AA0A6">Friday 12 Oct</text>
                  <text x="250" y="70" textAnchor="middle" className="text-[10px] font-bold" fill="#EDEDED">{filteredActivities.length} actions</text>
                </g>

                {/* X Axis labels */}
                <text x="0" y="195" className="text-[10px]" fill="#9AA0A6">06 OCT</text>
                <text x="125" y="195" textAnchor="middle" className="text-[10px]" fill="#9AA0A6">08 OCT</text>
                <text x="250" y="195" textAnchor="middle" className="text-[10px]" fill="#9AA0A6">10 OCT</text>
                <text x="375" y="195" textAnchor="middle" className="text-[10px]" fill="#9AA0A6">12 OCT</text>
                <text x="500" y="195" textAnchor="end" className="text-[10px]" fill="#9AA0A6">14 OCT</text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
            Enterprise Threat Logs
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "#9AA0A6" }}>
            Monitor and review data leakage attempts and redaction events across environments.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 p-1 mb-8">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm w-48 font-medium outline-none transition-all duration-200 cursor-pointer gold-focus-ring"
          style={{
            background: "#12141A",
            border: "1px solid rgba(42, 47, 58, 0.3)",
            color: "#9AA0A6",
          }}
        >
          <option value="all">All Activities</option>
          <option value="typed">Typing Events</option>
          <option value="pasted">Paste Events</option>
        </select>
      </div>

      {/* Table Structure */}
      <div className="mt-4">
        {/* Table Header */}
        <div
          className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-3 text-xs font-bold uppercase tracking-wider border-b"
          style={{ color: "#9AA0A6", borderColor: "rgba(42, 47, 58, 0.3)" }}
        >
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
            const riskColor = riskColorMap[activity.riskLevel];

            return (
              <div
                key={activity.id}
                className={cn(
                  "border-l-[3px] group transition-colors",
                  isExpanded
                    ? "border-b-0"
                    : "border-b"
                )}
                style={{
                  borderLeftColor: riskColor,
                  borderBottomColor: isExpanded ? undefined : "rgba(42, 47, 58, 0.15)",
                  background: isExpanded ? "#12141A" : undefined,
                }}
              >
                {/* Main Row */}
                <div
                  className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-4 items-center text-sm cursor-pointer table-row-hover"
                  onClick={() => toggleExpand(activity.id)}
                >
                  {/* USER */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{ background: "#1A1D24", color: "#EDEDED" }}
                    >
                      {activity.employeeInitials}
                    </div>
                    <span className="font-semibold" style={{ color: "#EDEDED" }}>{activity.employeeName}</span>
                  </div>

                  {/* ACTION */}
                  <div style={{ color: "#9AA0A6" }}>{activity.action}</div>

                  {/* DETECTION TYPE */}
                  <div style={{ color: "#9AA0A6" }}>{activity.detectionType}</div>

                  {/* RISK LEVEL */}
                  <div><RiskBadge riskLevel={activity.riskLevel} /></div>

                  {/* STATUS */}
                  <div><StatusDot status={activity.status} /></div>

                  {/* TIME */}
                  <div style={{ color: "#9AA0A6" }}>{activity.time}</div>
                </div>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2">
                    <div
                      className="glass-surface rounded-xl p-5 flex flex-col md:flex-row gap-8"
                    >
                      {/* Payload Section */}
                      <div className="flex-1 space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
                          CAPTURED DATA PAYLOAD
                        </div>
                        <div
                          className="font-mono text-sm p-4 rounded-lg break-all"
                          style={{
                            background: "#0F1115",
                            border: "1px solid rgba(42, 47, 58, 0.2)",
                            color: "#9AA0A6",
                          }}
                        >
                          {activity.payload.split("[REDACTED]").map((segment, i, arr) => (
                            <React.Fragment key={i}>
                              {segment}
                              {i !== arr.length - 1 && (
                                <span
                                  className="inline-block px-1.5 py-0.5 rounded text-xs font-bold mx-1 align-middle"
                                  style={{
                                    background: "rgba(198, 168, 94, 0.15)",
                                    color: "#C6A85E",
                                  }}
                                >
                                  [REDACTED]
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      {/* Assessment Section */}
                      <div className="md:w-64 space-y-6">
                        <div className="space-y-1">
                          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
                            RISK ASSESSMENT
                          </div>
                          <div className="text-3xl font-bold tracking-tighter" style={{ color: riskColor }}>
                            {activity.riskScore}/<span style={{ color: "rgba(154, 160, 166, 0.5)" }}>100</span>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
                            DETECTION PROTOCOL
                          </div>
                          <div className="text-xs font-bold uppercase opacity-80 break-words" style={{ color: "#EDEDED" }}>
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
