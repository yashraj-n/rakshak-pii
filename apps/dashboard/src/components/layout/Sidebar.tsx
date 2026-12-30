"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { clearJwt } from "@/lib/auth/token";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Activity,
  Settings,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import { PulseDot } from "@/components/21st/pulse-dot";

const navItems = [
  { label: "Dashboard", href: "/overview", icon: LayoutDashboard },
  { label: "Employees", href: "/employees", icon: Users },
  { label: "Activity", href: "/activity", icon: Activity },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    clearJwt();
    queryClient.clear();
    router.push("/login");
  };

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
        <motion.div 
          className={cn("mb-10 flex items-center gap-3", collapsed ? "justify-center px-0" : "px-2")}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="relative">
            <motion.div 
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" 
              style={{ background: "rgba(198, 168, 94, 0.12)", border: "1px solid rgba(198, 168, 94, 0.2)" }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
            </motion.div>
            <PulseDot color="#C6A85E" size={5} className="absolute -top-0.5 -right-0.5" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <h1 className="text-base font-bold tracking-tight whitespace-nowrap" style={{ color: "#EDEDED" }}>
                  Rakshak
                </h1>
                <p className="text-[10px] uppercase tracking-[0.15em] whitespace-nowrap" style={{ color: "#9AA0A6" }}>
                  Security Operations
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 relative">
          {navItems.map((item, i) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/overview" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg transition-all duration-200 relative",
                  collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                  isActive
                    ? "text-[#C6A85E]"
                    : "text-[#9AA0A6] hover:text-[#EDEDED]"
                )}
                style={{
                  background: isActive ? "rgba(198, 168, 94, 0.08)" : undefined,
                }}
                title={collapsed ? item.label : undefined}
              >
                {/* Animated active indicator bar */}
                {isActive && (
                  <motion.div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full"
                    style={{ background: "#C6A85E", height: "60%" }}
                    layoutId="sidebar-active-indicator"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                </motion.div>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -5 }}
                      transition={{ duration: 0.15, delay: i * 0.03 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <motion.button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center w-full py-2 mb-2 rounded-lg text-[#9AA0A6] hover:text-[#EDEDED] hover:bg-[#1A1D24] transition-all duration-200"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <motion.div
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.div>
        </motion.button>

        {/* Logout */}
        <div className="pt-4 border-t border-[#2A2F3A]/20">
          <motion.button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 py-2.5 rounded-lg group transition-colors duration-200",
              collapsed ? "justify-center px-2" : "px-3",
              "text-[#9AA0A6] hover:text-[#E05252] hover:bg-[#E05252]/8"
            )}
            whileHover={{ x: collapsed ? 0 : 2 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              whileHover={{ rotate: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <LogOut className="w-[18px] h-[18px] group-hover:text-[#E05252] transition-colors" />
            </motion.div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span 
                  className="text-sm font-medium group-hover:text-[#E05252] transition-colors"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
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
                "flex flex-col items-center gap-1 transition-colors duration-200 relative",
                isActive ? "text-[#C6A85E]" : "text-[#9AA0A6]"
              )}
            >
              {isActive && (
                <motion.div
                  className="absolute -top-4 w-8 h-[2px] rounded-full"
                  style={{ background: "#C6A85E" }}
                  layoutId="mobile-active-indicator"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
