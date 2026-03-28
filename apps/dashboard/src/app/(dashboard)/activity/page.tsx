'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useActivityLogsQuery } from '@/lib/activity/hooks';
import type { ActivityLog } from '@/lib/activity/types';
import { cn, computeRiskLevel, RISK_COLORS, type RiskLevel } from '@/lib/utils';
import { ScrollReveal } from '@/components/21st/scroll-reveal';
import { PulseDot } from '@/components/21st/pulse-dot';
import { TypingAnimation } from '@/components/21st/typing-animation';

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function buildTrendData(logs: ActivityLog[]) {
  const now = new Date();
  const days: { label: string; key: string }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    days.push({ label, key });
  }

  const buckets = new Map<string, { typed: number; pasted: number }>();
  for (const { key } of days) {
    buckets.set(key, { typed: 0, pasted: 0 });
  }

  for (const log of logs) {
    const key = new Date(log.createdAt).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (log.type === 'type') bucket.typed++;
    else bucket.pasted++;
  }

  return days.map(({ label, key }) => {
    const b = buckets.get(key)!;
    return { name: label, Typed: b.typed, Pasted: b.pasted };
  });
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const color = RISK_COLORS[level];
  return (
    <span
      className={cn(
        "px-2 py-0.5 text-xs font-bold border rounded uppercase",
        level === 'HIGH' && "animate-pulse"
      )}
      style={{ color, background: `${color}12`, borderColor: `${color}30` }}
    >
      {level}
    </span>
  );
}

function StatusDot({ status }: { status: 'blocked' | 'allowed' }) {
  const color = status === 'blocked' ? '#E05252' : '#3FAF7A';
  return (
    <div className="flex items-center gap-2">
      <PulseDot color={color} size={6} />
      <span className="font-medium capitalize" style={{ color: '#EDEDED' }}>
        {status}
      </span>
    </div>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg p-3 text-xs shadow-lg"
      style={{ background: '#1A1D24', border: '1px solid rgba(42, 47, 58, 0.4)' }}
    >
      <p className="font-bold mb-1.5" style={{ color: '#EDEDED' }}>
        {label}
      </p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 mb-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span style={{ color: '#9AA0A6' }}>{entry.name}:</span>
          <span className="font-bold" style={{ color: '#EDEDED' }}>
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

// Staggered row animation variants
const rowVariants = {
  hidden: { opacity: 0, x: -20, filter: "blur(4px)" },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: {
      delay: i * 0.04,
      duration: 0.35,
      ease: "easeOut" as const,
    },
  }),
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } },
};

const expandVariants = {
  hidden: {
    opacity: 0,
    height: 0,
    paddingTop: 0,
    paddingBottom: 0,
  },
  visible: {
    opacity: 1,
    height: "auto",
    paddingTop: 8,
    paddingBottom: 24,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
      opacity: { delay: 0.1 },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    paddingTop: 0,
    paddingBottom: 0,
    transition: { duration: 0.3 },
  },
};

export default function ActivityPage() {
  const logsQuery = useActivityLogsQuery({ limit: 100 });
  const logs = logsQuery.data ?? [];

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const trendData = useMemo(() => buildTrendData(logs), [logs]);

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return logs;
    if (filter === 'typed') return logs.filter((l) => l.type === 'type');
    if (filter === 'pasted') return logs.filter((l) => l.type === 'paste');
    return logs;
  }, [logs, filter]);

  if (logsQuery.isLoading) {
    return (
      <div className="px-8 py-6 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-3 text-sm" style={{ color: '#9AA0A6' }}>
          <div className="w-5 h-5 border-2 border-[#C6A85E]/30 border-t-[#C6A85E] rounded-full animate-spin" />
          Loading activity…
        </div>
      </div>
    );
  }

  if (logsQuery.isError) {
    return (
      <div className="px-8 py-6 w-full max-w-7xl mx-auto">
        <p className="text-sm" style={{ color: '#E05252' }}>
          {logsQuery.error.message}
        </p>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 space-y-6 w-full max-w-7xl mx-auto">
      <ScrollReveal>
        <div className="space-y-4 mb-10">
          <h2 className="text-3xl font-bold tracking-tight" style={{ color: '#EDEDED' }}>
            <TypingAnimation text="Activity Intelligence" speed={40} cursor={false} />
          </h2>

          <div className="surface-card p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: '#EDEDED' }}
                >
                  Activity Trends
                </h3>
                <p className="text-xs mt-1" style={{ color: '#9AA0A6' }}>
                  Typed vs Pasted interactions (7-day window)
                </p>
              </div>
            </div>

            <div className="h-56 w-full min-h-[224px]">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%" minHeight={224}>
                  <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradTyped" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C6A85E" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#C6A85E" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradPasted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9AA0A6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#9AA0A6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,47,58,0.25)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#9AA0A6', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#9AA0A6', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: 11, color: '#9AA0A6', paddingBottom: 8 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Typed"
                      stroke="#C6A85E"
                      strokeWidth={2}
                      fill="url(#gradTyped)"
                    />
                    <Area
                      type="monotone"
                      dataKey="Pasted"
                      stroke="#9AA0A6"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="url(#gradPasted)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-[#C6A85E]/20 border-t-[#C6A85E] rounded-full animate-spin" />
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.15}>
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight" style={{ color: '#EDEDED' }}>
              Enterprise Threat Logs
            </h1>
            <p className="text-sm mt-1.5" style={{ color: '#9AA0A6' }}>
              Monitor and review data leakage attempts and redaction events.
            </p>
          </div>
        </div>
      </ScrollReveal>

      <div className="flex items-center gap-3 p-1 mb-8">
        <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.15 }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm w-48 font-medium outline-none transition-all duration-200 cursor-pointer gold-focus-ring"
            style={{
              background: '#12141A',
              border: '1px solid rgba(42, 47, 58, 0.3)',
              color: '#9AA0A6',
            }}
          >
            <option value="all">All Activities</option>
            <option value="typed">Typing Events</option>
            <option value="pasted">Paste Events</option>
          </select>
        </motion.div>
      </div>

      <div className="mt-4">
        <div
          className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-3 text-xs font-bold uppercase tracking-wider border-b"
          style={{ color: '#9AA0A6', borderColor: 'rgba(42, 47, 58, 0.3)' }}
        >
          <div>USER</div>
          <div>ACTION</div>
          <div>DETECTION TYPE</div>
          <div>RISK LEVEL</div>
          <div>STATUS</div>
          <div>TIME</div>
        </div>

        <div className="flex flex-col">
          <AnimatePresence mode="popLayout">
            {filteredLogs.length === 0 ? (
              <motion.div
                className="px-6 py-12 text-center text-sm"
                style={{ color: '#9AA0A6' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                No activity logs found.
              </motion.div>
            ) : (
              filteredLogs.map((log, i) => {
                const isExpanded = expandedId === log.id;
                const risk = computeRiskLevel(log.detectionType);
                const riskColor = RISK_COLORS[risk];
                const name = log.employee?.name ?? 'Unknown';

                return (
                  <motion.div
                    key={log.id}
                    className={cn(
                      'border-l-[3px] group transition-colors',
                      isExpanded ? 'border-b-0' : 'border-b',
                    )}
                    style={{
                      borderLeftColor: riskColor,
                      borderBottomColor: isExpanded ? undefined : 'rgba(42, 47, 58, 0.15)',
                      background: isExpanded ? '#12141A' : undefined,
                    }}
                    custom={i}
                    variants={rowVariants}
                    initial="hidden"
                    animate="visible"
                    layout
                  >
                    <motion.div
                      className="grid grid-cols-[3fr_1.5fr_2fr_1.5fr_1.5fr_1.5fr] gap-4 px-6 py-4 items-center text-sm cursor-pointer table-row-hover"
                      onClick={() => setExpandedId(isExpanded ? null : log.id)}
                      whileHover={{ x: 2 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="flex items-center gap-3">
                        <motion.div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                          style={{ background: '#1A1D24', color: '#EDEDED' }}
                          whileHover={{ scale: 1.1 }}
                        >
                          {initials(name)}
                        </motion.div>
                        <span className="font-semibold" style={{ color: '#EDEDED' }}>
                          {name}
                        </span>
                      </div>

                      <div className="capitalize" style={{ color: '#9AA0A6' }}>
                        {log.type}
                      </div>

                      <div style={{ color: '#9AA0A6' }}>{log.detectionType.join(', ')}</div>

                      <div>
                        <RiskBadge level={risk} />
                      </div>

                      <div>
                        <StatusDot status={log.status} />
                      </div>

                      <div style={{ color: '#9AA0A6' }}>{relativeTime(log.createdAt)}</div>
                    </motion.div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          className="px-6 overflow-hidden"
                          variants={expandVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <div className="glass-surface rounded-xl p-5 flex flex-col md:flex-row gap-8">
                            <motion.div
                              className="flex-1 space-y-2"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.15 }}
                            >
                              <div
                                className="text-xs font-bold uppercase tracking-wider"
                                style={{ color: '#9AA0A6' }}
                              >
                                CAPTURED DATA PAYLOAD
                              </div>
                              <div
                                className="font-mono text-sm p-4 rounded-lg break-all"
                                style={{
                                  background: '#0F1115',
                                  border: '1px solid rgba(42, 47, 58, 0.2)',
                                  color: '#9AA0A6',
                                }}
                              >
                                {log.payload}
                              </div>
                            </motion.div>

                            <motion.div
                              className="md:w-64 space-y-6"
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.25 }}
                            >
                              <div className="space-y-1">
                                <div
                                  className="text-xs font-bold uppercase tracking-wider"
                                  style={{ color: '#9AA0A6' }}
                                >
                                  RISK ASSESSMENT
                                </div>
                                <div
                                  className="text-3xl font-bold tracking-tighter"
                                  style={{ color: riskColor }}
                                >
                                  {log.probability}/
                                  <span style={{ color: 'rgba(154, 160, 166, 0.5)' }}>100</span>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div
                                  className="text-xs font-bold uppercase tracking-wider"
                                  style={{ color: '#9AA0A6' }}
                                >
                                  DETECTED ENTITIES
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {log.detectionType.map((dt, dtIdx) => (
                                    <motion.span
                                      key={dt}
                                      className="text-xs font-bold uppercase px-2 py-0.5 rounded"
                                      style={{
                                        background: 'rgba(198, 168, 94, 0.1)',
                                        color: '#C6A85E',
                                        border: '1px solid rgba(198, 168, 94, 0.2)',
                                      }}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ delay: 0.3 + dtIdx * 0.05 }}
                                    >
                                      {dt}
                                    </motion.span>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
