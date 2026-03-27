"use client";

import React, { useState, useEffect } from "react";
import { useCurrentUser } from "@/lib/auth/hooks";

function AnimatedCounter({ end, duration = 1500 }: { end: number, duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(end * easeOutExpo));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return <>{count}</>;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export default function OverviewPage() {
  const { data: user } = useCurrentUser();
  const firstName = user?.fullName.split(' ')[0] ?? 'there';

  return (
    <section className="px-8 py-6 w-full max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here is what's happening with your workforce today.
          </p>
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Employees */}
        <div className="bg-surface-container p-6 rounded-xl border border-outline-variant/10 group hover:border-primary/20 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <span className="material-symbols-outlined">groups</span>
            </div>
            <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/5 rounded-full">+3 this month</span>
          </div>
          <p className="text-on-surface-variant text-sm font-medium">Total Employees</p>
          <h3 className="text-4xl font-bold mt-1 text-on-surface"><AnimatedCounter end={24} /></h3>
          <div className="mt-4 w-full bg-surface-container-lowest h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[85%] rounded-full"></div>
          </div>
        </div>

        {/* Active Employees */}
        <div className="bg-surface-container p-6 rounded-xl border border-outline-variant/10 group hover:border-primary/20 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-tertiary/10 text-tertiary">
              <span className="material-symbols-outlined">bolt</span>
            </div>
            <span className="text-xs font-bold text-tertiary px-2 py-1 bg-tertiary/5 rounded-full">75% online</span>
          </div>
          <p className="text-on-surface-variant text-sm font-medium">Active Employees</p>
          <h3 className="text-4xl font-bold mt-1 text-on-surface"><AnimatedCounter end={18} /></h3>
          <div className="mt-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-tertiary status-glow"></span>
            <span className="text-xs text-on-surface-variant">Real-time engagement high</span>
          </div>
        </div>

        {/* New Joiners */}
        <div className="bg-surface-container p-6 rounded-xl border border-outline-variant/10 group hover:border-primary/20 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
              <span className="material-symbols-outlined">person_add</span>
            </div>
            <span className="text-xs font-bold text-secondary px-2 py-1 bg-secondary/5 rounded-full">+2 this week</span>
          </div>
          <p className="text-on-surface-variant text-sm font-medium">New Joiners</p>
          <h3 className="text-4xl font-bold mt-1 text-on-surface"><AnimatedCounter end={4} /></h3>
          <div className="mt-4 flex -space-x-2">
            <img alt="New user" className="w-6 h-6 rounded-full border-2 border-surface-container-high object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJtPtBR7la_W5oTrI7XsuDZLVHdoFQK2m1wVlQkILFuBOhgjvsLHRHfNWe9S3gIhd8Mbhb_zHU0haGqLYtCMzac9g7yuM1-q1Km2TrReuiEUbVxOG9iEXkJyITUAYniZjiVmXER3kueKMrR1i-kzYYb-63pl0SDgqP6FW70WOYp7WpakmmOWH0NlPWqcmOpPw7Qx1XA-IoT47kOh20lSygKD9l5NsK8XAccjJBY2AKXkG2rUAOMTqQVblekmvo7aZkpE9L-c7KKVY_" crossOrigin="anonymous" referrerPolicy="no-referrer" />
            <img alt="New user" className="w-6 h-6 rounded-full border-2 border-surface-container-high object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhS9No2as17hYscxqeQ-Ltjlq9TPmNz5g5YFhDc0s30dfmYpn76z69TPxU4GSPOxpW6jGAjzdpnTlWWLgNG23GsW_RJXcwfnDYMJUt6K9WKo9ea7BJQ8Kj59zieYR6qFq9o7ye61gB-Pu_Od_lCJkb7MMs4A0_LNGXoz74SSWYCyMVplp28At9qaO9nVF_XmNgnJHyBWj2f2C2eVmTcFninFg4Zys_0SaUvKpncRR6qAKvz9982fsbWqHuGzQEjJjo6BP4I4F7vmju" crossOrigin="anonymous" referrerPolicy="no-referrer" />
            <div className="w-6 h-6 rounded-full border-2 border-surface-container-high bg-surface-container-lowest flex items-center justify-center text-[8px] font-bold text-on-surface">+2</div>
          </div>
        </div>
      </div>

      {/* Asymmetric Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Activity (Large Section) */}
        <div className="lg:col-span-8 bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant/5">
          <div className="p-6 flex justify-between items-center bg-surface-container-high/50 backdrop-blur-sm">
            <h4 className="text-lg font-bold tracking-tight text-on-surface">Recent Activity</h4>
            <button className="text-primary text-xs font-semibold hover:underline">View all logs</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-on-surface-variant text-xs uppercase tracking-widest border-b border-outline-variant/5">
                  <th className="px-6 py-4 font-semibold">Employee</th>
                  <th className="px-6 py-4 font-semibold">Action</th>
                  <th className="px-6 py-4 font-semibold text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                <tr className="hover:bg-surface-container-high/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">SC</div>
                      <div>
                        <p className="text-sm font-semibold text-on-surface">Sarah Chen</p>
                        <p className="text-xs text-on-surface-variant">Engineering</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                      <span className="text-sm text-on-surface">Joined the organization</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-on-surface-variant">2 hours ago</td>
                </tr>
                <tr className="hover:bg-surface-container-high/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-bold text-xs">JW</div>
                      <div>
                        <p className="text-sm font-semibold text-on-surface">James Wilson</p>
                        <p className="text-xs text-on-surface-variant">Product Design</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                      <span className="text-sm text-on-surface">Updated profile details</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-on-surface-variant">5 hours ago</td>
                </tr>
                <tr className="hover:bg-surface-container-high/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img alt="Employee" className="w-8 h-8 rounded-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7CS10ugGxukDjBHl6PdC1Ec8Imnpfts_p9WuX0-D5cRgavppnllCv-xMXoEIRrkjWfycIAuxHFn3iGWySPfRJcxQEVwgbji6dhC6SacoXcfnJVCvjg9iL-aNB-Gff8w1vu4146_Dxgyi0Dp7jkH_wU2oyr3uAjIwOeLKxpyhNNNmMOqiKwjUOwo-HAvydzLwbVDU5PabYR79c5VJYlKz70egc0vISfaYvb2eXlD9VG9SzBtsCqKLQEPBGps4C1OBkeCFi0mXWN_N8" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                      <div>
                        <p className="text-sm font-semibold text-on-surface">Elena Rodriguez</p>
                        <p className="text-xs text-on-surface-variant">Human Resources</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                      <span className="text-sm text-on-surface">Request for leave approved</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-on-surface-variant">Yesterday</td>
                </tr>
                <tr className="hover:bg-surface-container-high/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-tertiary/20 flex items-center justify-center text-tertiary font-bold text-xs">MK</div>
                      <div>
                        <p className="text-sm font-semibold text-on-surface">Marcus Kim</p>
                        <p className="text-xs text-on-surface-variant">Sales</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                      <span className="text-sm text-on-surface">Completed onboarding</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-on-surface-variant">Yesterday</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Workforce Insights (Small Section) */}
        {/* Workforce Insights (New Activity Distribution) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-surface-container p-6 rounded-xl border border-outline-variant/10">
            <h4 className="text-md font-bold mb-4 text-on-surface">Activity Distribution</h4>
            <div className="w-full flex h-3 rounded-full overflow-hidden mb-4 box-border border-outline-variant/10">
              <div className="bg-primary hover:opacity-80 transition-opacity w-[45%]" title="Login 45%"></div>
              <div className="bg-primary-container hover:opacity-80 transition-opacity w-[25%]" title="Edit 25%"></div>
              <div className="bg-secondary hover:opacity-80 transition-opacity w-[20%]" title="Create 20%"></div>
              <div className="bg-error/70 hover:opacity-80 transition-opacity w-[10%]" title="Delete 10%"></div>
            </div>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="text-on-surface-variant">Login</span>
                </div>
                <span className="font-bold text-on-surface">45%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary-container"></span>
                  <span className="text-on-surface-variant">Edit</span>
                </div>
                <span className="font-bold text-on-surface">25%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary"></span>
                  <span className="text-on-surface-variant">Create</span>
                </div>
                <span className="font-bold text-on-surface">20%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-error/70"></span>
                  <span className="text-on-surface-variant">Delete</span>
                </div>
                <span className="font-bold text-on-surface">10%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
