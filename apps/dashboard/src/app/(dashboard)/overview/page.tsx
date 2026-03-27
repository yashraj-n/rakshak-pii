"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useCurrentUser } from "@/lib/auth/hooks";
import { useEmployeesQuery } from "@/lib/employee/hooks";
import type { Employee } from "@/lib/employee/types";
import {
  ShieldAlert,
  Monitor,
  AlertTriangle,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

/* ─── Animated Counter ─── */
function AnimatedCounter({ end, duration = 1500 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(end * easeOutExpo));
      if (progress < 1) animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return <>{count}</>;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function startOfCurrentMonth(): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function thirtyDaysAgo(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d;
}

function initials(name: string): string {
  return name.split(/\s+/).map((p) => p[0]).join("").toUpperCase().slice(0, 2);
}

function computeKpis(employees: Employee[]) {
  const monthStart = startOfCurrentMonth();
  const since30 = thirtyDaysAgo();
  const addedThisMonth = employees.filter((e) => new Date(e.createdAt) >= monthStart).length;
  const newJoiners30d = employees.filter((e) => new Date(e.createdAt) >= since30);
  const recentJoiners = [...newJoiners30d].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const total = employees.length;
  const barPct = total === 0 ? 0 : Math.min(100, Math.round((newJoiners30d.length / total) * 100));

  return {
    total,
    addedThisMonth,
    newJoiners30dCount: newJoiners30d.length,
    recentJoinersPreview: recentJoiners.slice(0, 3),
    barPct,
  };
}

/* ─── Stat Card Component ─── */
function ThreatStatCard({
  title,
  value,
  icon: Icon,
  trend,
  accentColor,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: { value: string; positive: boolean };
  accentColor?: string;
}) {
  return (
    <div className="surface-card p-5 gold-glow gold-border-glow group">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
            {title}
          </p>
          <p className="text-3xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
            <AnimatedCounter end={value} />
          </p>
          {trend && (
            <div
              className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: trend.positive ? "rgba(63, 175, 122, 0.1)" : "rgba(224, 82, 82, 0.1)",
                color: trend.positive ? "#3FAF7A" : "#E05252",
              }}
            >
              {trend.positive ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : (
                <ArrowDownRight className="w-3 h-3" />
              )}
              {trend.value}
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: accentColor ? `${accentColor}12` : "rgba(198, 168, 94, 0.1)",
            border: `1px solid ${accentColor ? `${accentColor}25` : "rgba(198, 168, 94, 0.15)"}`,
          }}
        >
          <Icon className="w-5 h-5" style={{ color: accentColor || "#C6A85E" }} />
        </div>
      </div>
    </div>
  );
}

/* ─── System Status Card ─── */
function SystemStatusCard({
  label,
  status,
}: {
  label: string;
  status: "healthy" | "degraded" | "critical";
}) {
  const colorMap = {
    healthy: "#3FAF7A",
    degraded: "#E0B84C",
    critical: "#E05252",
  };
  const color = colorMap[status];

  return (
    <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: "#1A1D24" }}>
      <span className="text-sm font-medium" style={{ color: "#EDEDED" }}>{label}</span>
      <div className="flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${status === "critical" ? "alert-breathe" : ""}`}
          style={{ background: color }}
        />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color }}>
          {status}
        </span>
      </div>
    </div>
  );
}

/* ─── Main Overview Page ─── */
export default function OverviewPage() {
  const { data: user } = useCurrentUser();
  const firstName = user?.fullName.split(" ")[0] ?? "there";
  const employeesQuery = useEmployeesQuery();

  const kpis = useMemo(
    () => computeKpis(employeesQuery.data ?? []),
    [employeesQuery.data]
  );

  return (
    <section className="px-8 py-6 w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#EDEDED" }}>
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm mt-1" style={{ color: "#9AA0A6" }}>
            Here is your security operations overview.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: "#12141A", border: "1px solid rgba(42, 47, 58, 0.2)" }}>
          <div className="w-2 h-2 rounded-full" style={{ background: "#3FAF7A", boxShadow: "0 0 6px rgba(63, 175, 122, 0.4)" }} />
          <span className="text-xs font-semibold" style={{ color: "#3FAF7A" }}>All Systems Operational</span>
        </div>
      </div>

      {employeesQuery.isLoading ? (
        <div className="text-sm" style={{ color: "#9AA0A6" }}>Loading overview…</div>
      ) : employeesQuery.isError ? (
        <div className="text-sm" style={{ color: "#E05252" }}>{employeesQuery.error.message}</div>
      ) : (
        <>
          {/* Stat Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ThreatStatCard
              title="Threats Blocked"
              value={142}
              icon={ShieldAlert}
              trend={{ value: "+12.5%", positive: false }}
              accentColor="#E05252"
            />
            <ThreatStatCard
              title="Active Endpoints"
              value={kpis.total}
              icon={Monitor}
              trend={{ value: `+${kpis.addedThisMonth} this month`, positive: true }}
            />
            <ThreatStatCard
              title="PII Incidents (24h)"
              value={23}
              icon={AlertTriangle}
              trend={{ value: "-8.3%", positive: true }}
              accentColor="#E0B84C"
            />
            <ThreatStatCard
              title="Risk Score"
              value={67}
              icon={Gauge}
              trend={{ value: "Medium", positive: false }}
              accentColor="#E0B84C"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Threat Activity Table */}
            <div className="lg:col-span-8 surface-card overflow-hidden">
              <div className="p-5 flex justify-between items-center border-b border-[#2A2F3A]/20">
                <h4 className="text-sm font-bold uppercase tracking-wider" style={{ color: "#EDEDED" }}>
                  Recent Threat Activity
                </h4>
                <button
                  className="text-xs font-semibold transition-colors duration-200 hover:opacity-80"
                  style={{ color: "#C6A85E" }}
                >
                  View all logs
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs uppercase tracking-widest border-b border-[#2A2F3A]/15" style={{ color: "#9AA0A6" }}>
                      <th className="px-5 py-3.5 font-semibold">Source</th>
                      <th className="px-5 py-3.5 font-semibold">Event</th>
                      <th className="px-5 py-3.5 font-semibold">Risk</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2F3A]/10">
                    {[
                      { initials: "SC", name: "Sarah Chen", dept: "Engineering", event: "SSN Paste Detected", risk: "HIGH" as const, time: "2 hours ago" },
                      { initials: "JW", name: "James Wilson", dept: "Product Design", event: "Credit Card Input Blocked", risk: "HIGH" as const, time: "5 hours ago" },
                      { initials: "ER", name: "Elena Rodriguez", dept: "Human Resources", event: "Contact Info Flagged", risk: "MEDIUM" as const, time: "Yesterday" },
                      { initials: "MK", name: "Marcus Kim", dept: "Sales", event: "License Number Detected", risk: "LOW" as const, time: "Yesterday" },
                    ].map((row, i) => {
                      const riskColor = row.risk === "HIGH" ? "#E05252" : row.risk === "MEDIUM" ? "#E0B84C" : "#3FAF7A";
                      return (
                        <tr key={i} className="table-row-hover transition-colors group">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                                style={{ background: "rgba(198, 168, 94, 0.1)", color: "#C6A85E" }}
                              >
                                {row.initials}
                              </div>
                              <div>
                                <p className="text-sm font-semibold" style={{ color: "#EDEDED" }}>{row.name}</p>
                                <p className="text-xs" style={{ color: "#9AA0A6" }}>{row.dept}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: riskColor }} />
                              <span className="text-sm" style={{ color: "#EDEDED" }}>{row.event}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className="px-2 py-0.5 text-xs font-bold border rounded uppercase"
                              style={{
                                color: riskColor,
                                background: `${riskColor}12`,
                                borderColor: `${riskColor}30`,
                              }}
                            >
                              {row.risk}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right text-xs" style={{ color: "#9AA0A6" }}>{row.time}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-4 space-y-6">
              {/* Risk Distribution */}
              <div className="surface-card p-5">
                <h4 className="text-sm font-bold uppercase tracking-wider mb-5" style={{ color: "#EDEDED" }}>
                  Risk Distribution
                </h4>

                {/* Donut-style bar */}
                <div className="w-full flex h-2.5 rounded-full overflow-hidden mb-5" style={{ background: "#1A1D24" }}>
                  <div className="transition-all duration-500 rounded-l-full" style={{ width: "35%", background: "#E05252" }} title="High 35%" />
                  <div className="transition-all duration-500" style={{ width: "25%", background: "#E0B84C" }} title="Medium 25%" />
                  <div className="transition-all duration-500" style={{ width: "30%", background: "#3FAF7A" }} title="Low 30%" />
                  <div className="transition-all duration-500 rounded-r-full" style={{ width: "10%", background: "#4A90E2" }} title="Info 10%" />
                </div>

                <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                  {[
                    { label: "High Risk", color: "#E05252", pct: "35%" },
                    { label: "Medium", color: "#E0B84C", pct: "25%" },
                    { label: "Low Risk", color: "#3FAF7A", pct: "30%" },
                    { label: "Info", color: "#4A90E2", pct: "10%" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                        <span style={{ color: "#9AA0A6" }}>{item.label}</span>
                      </div>
                      <span className="font-bold" style={{ color: "#EDEDED" }}>{item.pct}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Status */}
              <div className="surface-card p-5">
                <h4 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: "#EDEDED" }}>
                  System Status
                </h4>
                <div className="space-y-2">
                  <SystemStatusCard label="Detection Engine" status="healthy" />
                  <SystemStatusCard label="Endpoint Monitor" status="healthy" />
                  <SystemStatusCard label="Alert Pipeline" status="degraded" />
                  <SystemStatusCard label="Threat Intel Feed" status="healthy" />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
