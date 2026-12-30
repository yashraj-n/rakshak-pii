'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useCurrentUser } from '@/lib/auth/hooks';
import { useEmployeesQuery } from '@/lib/employee/hooks';
import { useActivityLogsQuery } from '@/lib/activity/hooks';
import type { ActivityLog } from '@/lib/activity/types';
import { computeRiskLevel, RISK_COLORS, type RiskLevel } from '@/lib/utils';
import {
  ShieldAlert,
  Activity,
  Users,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { AnimatedCounter } from '@/components/21st/animated-counter';
import { ScrollReveal } from '@/components/21st/scroll-reveal';
import { PulseDot } from '@/components/21st/pulse-dot';
import { BorderBeam } from '@/components/21st/border-beam';
import { TypingAnimation } from '@/components/21st/typing-animation';
import { DetectionMarquee } from '@/components/dashboard/DetectionMarquee';
import { useIsMounted } from '@/lib/use-is-mounted';
import { AnimatePresence } from 'framer-motion';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function isToday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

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

interface KpiCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  trend?: { value: string; positive: boolean };
  accentColor?: string;
  index: number;
  highlight?: boolean;
}

function KpiCard({ title, value, icon: Icon, trend, accentColor, index, highlight }: KpiCardProps) {
  return (
    <ScrollReveal delay={index * 0.1} className="h-full">
      <motion.div
        className="surface-card p-5 gold-glow gold-border-glow group relative overflow-hidden h-full flex flex-col justify-between"
        whileHover={{ y: -2, transition: { duration: 0.2 } }}
      >
        {highlight && (
          <BorderBeam colorFrom="#E05252" colorTo="#E0B84C" size={150} duration={8} borderWidth={1} />
        )}

        <div className="flex items-start justify-between relative z-10 flex-1">
          <div className="space-y-2 flex flex-col h-full w-full">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#9AA0A6' }}>
                {title}
              </p>
              <p className="text-3xl font-bold tracking-tight mt-1" style={{ color: '#EDEDED' }}>
                <AnimatedCounter value={value} duration={1.5} />
              </p>
            </div>
          </div>
          <motion.div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ml-4"
            style={{
              background: accentColor ? `${accentColor}12` : 'rgba(198, 168, 94, 0.1)',
              border: `1px solid ${accentColor ? `${accentColor}25` : 'rgba(198, 168, 94, 0.15)'}`,
            }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Icon className="w-5 h-5" style={{ color: accentColor || '#C6A85E' }} />
          </motion.div>
        </div>

        <div className="relative z-10 mt-auto pt-4 min-h-[32px] flex items-end">
          {trend ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: trend.positive ? 'rgba(63, 175, 122, 0.1)' : 'rgba(224, 82, 82, 0.1)',
                color: trend.positive ? '#3FAF7A' : '#E05252',
              }}
            >
              {trend.positive ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : (
                <ArrowDownRight className="w-3 h-3" />
              )}
              {trend.value}
            </motion.div>
          ) : (
            <div className="h-6"></div>
          )}
        </div>
      </motion.div>
    </ScrollReveal>
  );
}

function computeOverviewKpis(logs: ActivityLog[], employeeCount: number) {
  const total = logs.length;
  const today = logs.filter((l) => isToday(l.createdAt)).length;
  const blocked = logs.filter((l) => l.status === 'blocked').length;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = (d: string) => {
    const dt = new Date(d);
    return (
      dt.getFullYear() === yesterday.getFullYear() &&
      dt.getMonth() === yesterday.getMonth() &&
      dt.getDate() === yesterday.getDate()
    );
  };
  const yesterdayCount = logs.filter((l) => isYesterday(l.createdAt)).length;
  const todayTrend =
    yesterdayCount === 0
      ? today > 0
        ? '+100%'
        : '0%'
      : `${today >= yesterdayCount ? '+' : ''}${Math.round(((today - yesterdayCount) / yesterdayCount) * 100)}%`;

  return { total, today, employeeCount, blocked, todayTrend, todayUp: today >= yesterdayCount };
}

function computeRiskDistribution(logs: ActivityLog[]) {
  const counts: Record<RiskLevel, number> = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const log of logs) {
    counts[computeRiskLevel(log.detectionType)]++;
  }
  const total = logs.length || 1;
  return {
    high: { count: counts.HIGH, pct: Math.round((counts.HIGH / total) * 100) },
    medium: { count: counts.MEDIUM, pct: Math.round((counts.MEDIUM / total) * 100) },
    low: { count: counts.LOW, pct: Math.round((counts.LOW / total) * 100) },
  };
}

// Staggered row animation variants
const rowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.3,
      ease: "easeOut" as const,
    },
  }),
};

export default function OverviewPage() {
  const mounted = useIsMounted();
  const { data: user } = useCurrentUser();
  const firstName = user?.fullName.split(' ')[0] ?? 'there';
  const employeesQuery = useEmployeesQuery();
  const logsQuery = useActivityLogsQuery({ limit: 100 });
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  const logs = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);
  const kpis = useMemo(
    () => computeOverviewKpis(logs, employeesQuery.data?.length ?? 0),
    [logs, employeesQuery.data],
  );
  const riskDist = useMemo(() => computeRiskDistribution(logs), [logs]);
  const recentLogs = useMemo(() => logs.slice(0, 5), [logs]);

  const isLoading = !mounted || employeesQuery.isLoading || logsQuery.isLoading;
  const error = employeesQuery.error || logsQuery.error;

  return (
    <section className="px-8 py-6 w-full max-w-7xl mx-auto space-y-8">
      <motion.div
        className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#EDEDED' }}>
            <TypingAnimation
              text={`${getGreeting()}, ${firstName}`}
              speed={35}
              delay={200}
              cursor={false}
            />
          </h1>
          <p className="text-sm mt-1" style={{ color: '#9AA0A6' }}>
            Here is your security operations overview.
          </p>
        </div>
      </motion.div>

      {isLoading ? (
        <motion.div
          className="text-sm"
          style={{ color: '#9AA0A6' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-[#C6A85E]/30 border-t-[#C6A85E] rounded-full animate-spin" />
            Loading overview…
          </div>
        </motion.div>
      ) : error ? (
        <div className="text-sm" style={{ color: '#E05252' }}>
          {error.message}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Overall Incidents"
              value={kpis.total}
              icon={ShieldAlert}
              accentColor="#E05252"
              index={0}
              highlight={kpis.total > 0}
            />
            <KpiCard
              title="Incidents Today"
              value={kpis.today}
              icon={Activity}
              trend={{ value: kpis.todayTrend, positive: !kpis.todayUp }}
              accentColor="#E0B84C"
              index={1}
            />
            <KpiCard
              title="Total Employees"
              value={kpis.employeeCount}
              icon={Users}
              index={2}
            />
            <KpiCard
              title="Total Redactions"
              value={kpis.blocked}
              icon={ShieldCheck}
              accentColor="#3FAF7A"
              index={3}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <ScrollReveal delay={0.3} className="lg:col-span-8">
              <div className="surface-card overflow-hidden">
                <div className="p-5 flex justify-between items-center border-b border-[#2A2F3A]/20">
                  <h4
                    className="text-sm font-bold uppercase tracking-wider"
                    style={{ color: '#EDEDED' }}
                  >
                    Recent Threat Activity
                  </h4>
                  <motion.span
                    className="text-[10px] font-bold uppercase tracking-widest"
                    style={{ color: '#9AA0A6' }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    Live Feed
                  </motion.span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr
                        className="text-xs uppercase tracking-widest border-b border-[#2A2F3A]/15"
                        style={{ color: '#9AA0A6' }}
                      >
                        <th className="px-5 py-3.5 font-semibold">Source</th>
                        <th className="px-5 py-3.5 font-semibold">Event</th>
                        <th className="px-5 py-3.5 font-semibold">Risk</th>
                        <th className="px-5 py-3.5 font-semibold">Status</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2F3A]/10">
                      {recentLogs.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-8 text-center text-sm"
                            style={{ color: '#9AA0A6' }}
                          >
                            No activity yet.
                          </td>
                        </tr>
                      ) : (
                        recentLogs.map((log, i) => {
                          const risk = computeRiskLevel(log.detectionType);
                          const riskColor = RISK_COLORS[risk];
                          const name = log.employee?.name ?? 'Unknown';
                          const statusColor = log.status === 'blocked' ? '#E05252' : '#3FAF7A';
                          const isExpanded = expandedId === log.id;

                          return (
                            <React.Fragment key={log.id}>
                              <motion.tr
                                className={`table-row-hover transition-colors group cursor-pointer ${isExpanded ? 'bg-[#12141A]' : ''}`}
                                onClick={() => setExpandedId(isExpanded ? null : log.id)}
                                custom={i}
                                variants={rowVariants}
                                initial="hidden"
                                animate="visible"
                              >
                                <td className="px-5 py-4 relative group">
                                  <div className="flex items-center gap-3">
                                    <motion.div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                                      style={{ background: 'rgba(198, 168, 94, 0.1)', color: '#C6A85E' }}
                                      whileHover={{ scale: 1.1 }}
                                    >
                                      {initials(name)}
                                    </motion.div>
                                    <div>
                                      <p className="text-sm font-semibold" style={{ color: '#EDEDED' }}>
                                        {name}
                                      </p>
                                      <p className="text-xs" style={{ color: '#9AA0A6' }}>{log.employee?.email ?? ''}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex items-center h-[28px] overflow-hidden max-w-[180px]">
                                    <DetectionMarquee types={log.detectionType} />
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <span
                                    className={`px-2 py-0.5 text-xs font-bold border rounded uppercase ${risk === 'HIGH' ? 'animate-pulse' : ''}`}
                                    style={{ color: riskColor, background: `${riskColor}12`, borderColor: `${riskColor}30` }}
                                  >
                                    {risk}
                                  </span>
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-2">
                                    <PulseDot color={statusColor} size={6} />
                                    <span className="text-sm font-medium capitalize" style={{ color: '#EDEDED' }}>
                                      {log.status}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-right text-xs relative" style={{ color: '#9AA0A6' }}>
                                  <span className="group-hover:opacity-0 transition-opacity whitespace-nowrap">{relativeTime(log.createdAt)}</span>
                                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-widest font-bold text-[#C6A85E] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap overflow-hidden">
                                    Expand
                                  </span>
                                </td>
                              </motion.tr>

                              <AnimatePresence>
                                {isExpanded && (
                                  <tr className="bg-[#12141A]">
                                    <td colSpan={5} className="!p-0 border-none">
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="px-5 pb-5 pt-0 overflow-hidden"
                                      >
                                        <div className="bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl p-4 flex gap-6">
                                          <div className="flex-1 space-y-2">
                                            <div className="text-[9px] font-bold uppercase tracking-wider text-[#9AA0A6]">Captured Payload</div>
                                            <div className="font-mono text-xs p-3 rounded-lg bg-[#12141A] border border-[#2A2F3A]/50 text-[#9AA0A6] break-all">
                                              {log.payload}
                                            </div>
                                          </div>
                                          <div className="w-32 space-y-2">
                                            <div className="text-[9px] font-bold uppercase tracking-wider text-[#9AA0A6]">Risk Score</div>
                                            <div className="text-2xl font-bold tracking-tighter" style={{ color: riskColor }}>
                                              {log.probability}/<span className="text-[#9AA0A6] opacity-50">100</span>
                                            </div>
                                          </div>
                                        </div>
                                      </motion.div>
                                    </td>
                                  </tr>
                                )}
                              </AnimatePresence>
                            </React.Fragment>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.4} className="lg:col-span-4">
              <div className="space-y-6">
                <div className="surface-card p-5">
                  <h4
                    className="text-sm font-bold uppercase tracking-wider mb-5"
                    style={{ color: '#EDEDED' }}
                  >
                    Risk Distribution
                  </h4>

                  <div
                    className="w-full flex h-2.5 rounded-full overflow-hidden mb-5"
                    style={{ background: '#1A1D24' }}
                  >
                    {riskDist.high.pct > 0 && (
                      <motion.div
                        className="rounded-l-full"
                        style={{ background: RISK_COLORS.HIGH }}
                        initial={{ width: 0 }}
                        animate={{ width: `${riskDist.high.pct}%` }}
                        transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                        title={`High ${riskDist.high.pct}%`}
                      />
                    )}
                    {riskDist.medium.pct > 0 && (
                      <motion.div
                        style={{ background: RISK_COLORS.MEDIUM }}
                        initial={{ width: 0 }}
                        animate={{ width: `${riskDist.medium.pct}%` }}
                        transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
                        title={`Medium ${riskDist.medium.pct}%`}
                      />
                    )}
                    {riskDist.low.pct > 0 && (
                      <motion.div
                        className="rounded-r-full"
                        style={{ background: RISK_COLORS.LOW }}
                        initial={{ width: 0 }}
                        animate={{ width: `${riskDist.low.pct}%` }}
                        transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}
                        title={`Low ${riskDist.low.pct}%`}
                      />
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    {(
                      [
                        { label: 'High Risk', level: 'HIGH' as RiskLevel, data: riskDist.high },
                        { label: 'Medium', level: 'MEDIUM' as RiskLevel, data: riskDist.medium },
                        { label: 'Low Risk', level: 'LOW' as RiskLevel, data: riskDist.low },
                      ] as const
                    ).map((item, i) => (
                      <motion.div
                        key={item.level}
                        className="flex items-center justify-between"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + i * 0.1 }}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: RISK_COLORS[item.level] }}
                          />
                          <span style={{ color: '#9AA0A6' }}>{item.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold" style={{ color: '#EDEDED' }}>
                            <AnimatedCounter value={item.data.pct} suffix="%" duration={1.2} />
                          </span>
                          <span className="text-xs" style={{ color: '#9AA0A6' }}>
                            ({item.data.count})
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </>
      )}
    </section>
  );
}
