'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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
import { useEmployeesQuery } from '@/lib/employee/hooks';
import type { ActivityLog } from '@/lib/activity/types';
import { cn, computeRiskLevel, RISK_COLORS } from '@/lib/utils';
import { useIsMounted } from '@/lib/use-is-mounted';
import { ScrollReveal } from '@/components/21st/scroll-reveal';
import { PulseDot } from '@/components/21st/pulse-dot';
import { TypingAnimation } from '@/components/21st/typing-animation';
import { DetectionBadge } from '@/components/dashboard/DetectionBadge';
import { DetectionMarquee } from '@/components/dashboard/DetectionMarquee';
import { DescriptionMarquee } from '@/components/dashboard/DescriptionMarquee';
import { ChevronDown, Search, X } from 'lucide-react';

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

function ActivityContent() {
  const mounted = useIsMounted();
  const searchParams = useSearchParams();
  const employeeIdParam = searchParams.get('employee');

  const logsQuery = useActivityLogsQuery({ limit: 100 });
  const employeesQuery = useEmployeesQuery();
  const logs = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [activityFilter, setActivityFilter] = useState('All');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [selectedEmployeesOverride, setSelectedEmployeesOverride] = useState<string[] | null>(null);
  const [empDropdownOpen, setEmpDropdownOpen] = useState(false);
  const [actDropdownOpen, setActDropdownOpen] = useState(false);

  const initialEmployeeFromQuery = useMemo(() => {
    if (!employeeIdParam) return [];
    const fromRoster = employeesQuery.data?.find((e) => e.id === employeeIdParam)?.name;
    if (fromRoster) return [fromRoster];
    const fromLog = logs.find((l) => l.employeeId === employeeIdParam)?.employee?.name;
    return fromLog ? [fromLog] : [];
  }, [employeeIdParam, employeesQuery.data, logs]);

  const selectedEmployees = selectedEmployeesOverride ?? initialEmployeeFromQuery;
  const setSelectedEmployees = (
    updater: string[] | ((prev: string[]) => string[]),
  ) => {
    setSelectedEmployeesOverride((prev) => {
      const current = prev ?? initialEmployeeFromQuery;
      return typeof updater === 'function' ? updater(current) : updater;
    });
  };

  const trendData = useMemo(() => buildTrendData(logs), [logs]);

  const allEmployees = useMemo(() => {
    const set = new Set<string>();
    logs.forEach(l => { if (l.employee?.name) set.add(l.employee.name); });
    return Array.from(set);
  }, [logs]);

  const filteredLogs = useMemo(() => {
    let result = logs;

    if (activityFilter === 'PII Detected') {
      result = result.filter(l => l.detectionType.some(dt => !dt.includes('API_KEY') && !dt.includes('JWT') && dt !== 'SAFE'));
    } else if (activityFilter === 'Code Leak') {
      result = result.filter(l => l.detectionType.some(dt => dt.includes('API_KEY') || dt.includes('JWT') || dt.includes('SECRET')));
    } else if (activityFilter === 'Redacted') {
      result = result.filter(l => l.status === 'blocked');
    } else if (activityFilter === 'Allowed') {
      result = result.filter(l => l.status === 'allowed');
    }

    if (selectedEmployees.length > 0) {
      result = result.filter(l => l.employee && selectedEmployees.includes(l.employee.name));
    }

    return result;
  }, [logs, activityFilter, selectedEmployees]);

  if (!mounted || logsQuery.isLoading) {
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

            <div className="h-56 w-full min-h-[224px] min-w-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height={224} minWidth={0}>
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

      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-8 relative z-40">
        
        {/* Activity Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setActDropdownOpen(!actDropdownOpen)}
            className="flex items-center justify-between px-4 py-2 bg-[#12141A] border border-[#2A2F3A] rounded-xl text-sm font-medium text-[#EDEDED] w-48 transition-all hover:bg-[#1A1D24] active:scale-[0.98]"
          >
            {activityFilter}
            <ChevronDown className="w-4 h-4 text-[#9AA0A6]" />
          </button>
          
          <AnimatePresence>
            {actDropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-2 w-48 bg-[#12141A] border border-[#2A2F3A] rounded-xl shadow-2xl py-2 z-50 overflow-hidden"
              >
                {['All', 'PII Detected', 'Code Leak', 'Redacted', 'Allowed'].map(type => (
                  <div 
                    key={type}
                    onClick={() => { setActivityFilter(type); setActDropdownOpen(false); }}
                    className={cn(
                      "px-4 py-2 text-sm cursor-pointer transition-colors duration-150 ease-out",
                      activityFilter === type ? "text-[#C6A85E] bg-[#C6A85E]/5" : "text-[#9AA0A6] hover:bg-[#1A1D24] hover:text-[#EDEDED]"
                    )}
                  >
                    {type}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Employee Multi-Select */}
        <div className="relative flex-1 max-w-lg">
          <div className="min-h-[40px] px-2 py-1.5 bg-[#12141A] border border-[#2A2F3A] rounded-xl flex flex-wrap items-center gap-2 focus-within:border-[#C6A85E]/50 transition-colors">
            <Search className="w-4 h-4 text-[#9AA0A6] ml-2 shrink-0" />
            
            {selectedEmployees.map(emp => (
              <span key={emp} className="bg-[#1A1D24] border border-[#2A2F3A] text-xs font-semibold text-[#EDEDED] px-2.5 py-1 rounded inline-flex items-center gap-1.5 transition-colors hover:border-[#C6A85E]/30">
                {emp}
                <button onClick={() => setSelectedEmployees(prev => prev.filter(e => e !== emp))} className="hover:text-[#C6A85E]"><X className="w-3 h-3" /></button>
              </span>
            ))}
            
            <input 
              type="text" 
              placeholder={selectedEmployees.length === 0 ? "Search employees..." : ""}
              value={employeeSearch}
              onChange={e => setEmployeeSearch(e.target.value)}
              onFocus={() => setEmpDropdownOpen(true)}
              className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-[#EDEDED] placeholder:text-[#9AA0A6]/50"
            />
          </div>

          <AnimatePresence>
            {empDropdownOpen && employeeSearch.trim().length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute top-full left-0 mt-2 w-full bg-[#12141A] border border-[#2A2F3A] rounded-xl shadow-2xl py-2 z-50 max-h-48 overflow-y-auto"
              >
                {allEmployees.filter(e => e.toLowerCase().includes(employeeSearch.toLowerCase()) && !selectedEmployees.includes(e)).length === 0 ? (
                  <div className="px-4 py-3 text-sm text-[#9AA0A6]">No personnel found.</div>
                ) : (
                  allEmployees
                    .filter(e => e.toLowerCase().includes(employeeSearch.toLowerCase()) && !selectedEmployees.includes(e))
                    .map(emp => (
                      <div 
                        key={emp}
                        onClick={() => {
                          setSelectedEmployees([...selectedEmployees, emp]);
                          setEmployeeSearch('');
                        }}
                        className="px-4 py-2 text-sm text-[#EDEDED] cursor-pointer hover:bg-[#1A1D24] hover:text-[#C6A85E] transition-colors"
                      >
                        {emp}
                      </div>
                    ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {(selectedEmployees.length > 0 || activityFilter !== 'All') && (
          <button 
            onClick={() => { setSelectedEmployees([]); setActivityFilter('All'); setEmployeeSearch(''); }}
            className="text-xs font-bold uppercase tracking-wider text-[#9AA0A6] hover:text-[#E05252] transition-colors px-3 py-2"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="mt-4">
        <div
          className="grid grid-cols-[2fr_4fr_3fr_1.5fr_1.5fr] gap-4 px-6 py-3 text-xs font-bold uppercase tracking-wider border-b"
          style={{ color: '#9AA0A6', borderColor: 'rgba(42, 47, 58, 0.3)' }}
        >
          <div>USER</div>
          <div>ACTIVITY DETAILS</div>
          <div>DETECTION TYPE</div>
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
                      className="grid grid-cols-[2fr_4fr_3fr_1.5fr_1.5fr] gap-4 px-6 py-4 items-center text-sm cursor-pointer table-row-hover"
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

                      <div className="pr-4 overflow-hidden">
                        <DescriptionMarquee types={log.detectionType} actionType={log.type as 'type' | 'paste'} />
                      </div>

                      <div className="flex items-center h-[32px] overflow-hidden">
                        <DetectionMarquee types={log.detectionType} />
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
                                <motion.div className="group relative cursor-pointer inline-block">
                                  <div
                                    className="text-3xl font-bold tracking-tighter transition-colors"
                                    style={{ color: riskColor }}
                                  >
                                    {log.probability}/
                                    <span style={{ color: 'rgba(154, 160, 166, 0.5)' }}>100</span>
                                  </div>
                                  <div className="text-[10px] mt-1 text-[#C6A85E]">
                                    {log.probability >= 70 ? 'High sensitivity personal data detected' : log.probability >= 40 ? 'Moderate sensitivity data detected' : 'Low sensitivity data processed'}
                                  </div>

                                  <div className="absolute top-full left-0 mt-2 w-56 p-4 rounded-xl border bg-[#12141A] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 shadow-2xl" style={{ borderColor: 'rgba(42,47,58,0.5)' }}>
                                    <div className="text-[9px] uppercase tracking-widest text-[#9AA0A6] mb-3 pb-2 border-b border-[#2A2F3A]/50">Score Breakdown</div>
                                    <div className="space-y-2 text-xs">
                                      <div className="flex justify-between items-center">
                                        <span style={{ color: '#EDEDED' }}>PII Sensitivity</span>
                                        <span style={{ color: '#E05252' }}>+{Math.floor(log.probability * 0.4)}</span>
                                      </div>
                                      <div className="flex justify-between items-center">
                                        <span style={{ color: '#EDEDED' }}>Data Type Risk</span>
                                        <span style={{ color: '#E0B84C' }}>+{Math.floor(log.probability * 0.35)}</span>
                                      </div>
                                      <div className="flex justify-between items-center">
                                        <span style={{ color: '#EDEDED' }}>Context Risk</span>
                                        <span style={{ color: '#3FAF7A' }}>+{log.probability - Math.floor(log.probability * 0.4) - Math.floor(log.probability * 0.35)}</span>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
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
                                    <DetectionBadge key={dtIdx} type={dt} />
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

export default function ActivityPage() {
  return (
    <Suspense
      fallback={
        <div className="px-8 py-6 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3 text-sm" style={{ color: '#9AA0A6' }}>
            <div className="w-5 h-5 border-2 border-[#C6A85E]/30 border-t-[#C6A85E] rounded-full animate-spin" />
            Loading activity…
          </div>
        </div>
      }
    >
      <ActivityContent />
    </Suspense>
  );
}
