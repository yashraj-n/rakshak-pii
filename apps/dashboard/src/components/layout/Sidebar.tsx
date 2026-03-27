"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/overview", icon: "dashboard_customize" },
  { label: "Employees", href: "/employees", icon: "group" },
  { label: "Activity", href: "/activity", icon: "history" },
  { label: "Settings", href: "/settings", icon: "settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden md:flex flex-col h-full py-6 px-4 bg-surface-container-low shrink-0 w-64 border-r border-outline-variant/10 font-sans font-medium tracking-tight text-sm">
        <div className="mb-10 px-2 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-lg">
              corporate_fare
            </span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tighter text-on-surface">
              Enterprise OS
            </h1>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
              Management Suite
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/overview" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  isActive
                    ? "text-primary bg-primary/10 shadow-[inset_2px_0_0_0_currentColor]"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50"
                )}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-outline-variant/10 space-y-1">
          <Link
            href="/support"
            className="flex items-center gap-3 px-3 py-2.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 transition-colors duration-200"
          >
            <span className="material-symbols-outlined">help_outline</span>
            <span>Support</span>
          </Link>
          <Link
            href="/account"
            className="flex items-center gap-3 px-3 py-2.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/50 transition-colors duration-200"
          >
            <span className="material-symbols-outlined">manage_accounts</span>
            <span>Account</span>
          </Link>
        </div>
      </aside>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-header flex justify-around items-center h-16 px-4 z-50">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/overview" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1",
                isActive ? "text-primary" : "text-on-surface-variant"
              )}
            >
              <span
                className={cn("material-symbols-outlined", isActive && "[font-variation-settings:'FILL'_1]")}
              >
                {item.icon}
              </span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
