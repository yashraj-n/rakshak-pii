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

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="px-8 py-6 space-y-6 w-full font-sans">
      {/* Header area structured like the Security Dashboard UI */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">Enterprise Threat Logs</h1>
          <p className="text-sm text-on-surface-variant mt-1.5">
            Monitor and review data leakage attempts and redaction events across environments.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 p-1">
        <button className="flex items-center justify-between bg-surface-container-low border border-outline-variant/20 px-3 py-2 rounded-lg text-sm w-48 hover:bg-surface-container transition-colors">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]">filter_alt</span>
            <span>all</span>
          </div>
          <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
        </button>

        <button className="flex items-center gap-2 bg-surface-container-low border border-outline-variant/20 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container transition-colors">
          <span className="material-symbols-outlined text-[18px]">calendar_today</span>
          <span>Select incident date</span>
        </button>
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
          {mockActivities.map((activity) => {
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
