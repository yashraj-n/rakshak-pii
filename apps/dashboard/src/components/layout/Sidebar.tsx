"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/overview", icon: LayoutDashboard },
  { label: "Employees", href: "/employees", icon: Users },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col h-full py-6 shrink-0 border-r border-[#2A2F3A]/20 font-sans font-medium tracking-tight text-sm transition-all duration-300",
          collapsed ? "w-[72px] px-2" : "w-64 px-4"
        )}
        style={{ background: "#0F1115" }}
      >
        {/* Brand */}
        <div className={cn("mb-10 flex items-center gap-3", collapsed ? "justify-center px-0" : "px-2")}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(198, 168, 94, 0.12)", border: "1px solid rgba(198, 168, 94, 0.2)" }}>
            <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-base font-bold tracking-tight" style={{ color: "#EDEDED" }}>
                Rakshak
              </h1>
              <p className="text-[10px] uppercase tracking-[0.15em]" style={{ color: "#9AA0A6" }}>
                Security Operations
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/overview" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg transition-all duration-200",
                  collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                  isActive
                    ? "text-[#C6A85E] shadow-[inset_3px_0_0_0_#C6A85E]"
                    : "text-[#9AA0A6] hover:text-[#EDEDED]"
                )}
                style={{
                  background: isActive ? "rgba(198, 168, 94, 0.08)" : undefined,
                }}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-2 mb-2 rounded-lg text-[#9AA0A6] hover:text-[#EDEDED] hover:bg-[#1A1D24] transition-all duration-200"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Logout */}
        <div className="pt-4 border-t border-[#2A2F3A]/20">
          <button
            onClick={() => { window.location.href = '/login'; }}
            className={cn(
              "w-full flex items-center gap-3 py-2.5 rounded-lg group transition-colors duration-200",
              collapsed ? "justify-center px-2" : "px-3",
              "text-[#9AA0A6] hover:text-[#E05252] hover:bg-[#E05252]/8"
            )}
          >
            <LogOut className="w-[18px] h-[18px] group-hover:text-[#E05252] transition-colors" />
            {!collapsed && <span className="text-sm font-medium group-hover:text-[#E05252] transition-colors">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-header flex justify-around items-center h-16 px-4 z-50 border-t border-[#2A2F3A]/20">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/overview" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors duration-200",
                isActive ? "text-[#C6A85E]" : "text-[#9AA0A6]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
