"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { Particles } from "@/components/21st/particles";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden relative" style={{ background: '#0A0A0A' }}>
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <Particles quantity={40} speed={0.15} connectDistance={100} />
      </div>
      
      <div className="z-10 bg-[#0A0A0A] border-r border-[#2A2F3A]/20">
        <Sidebar />
      </div>
      <main className="flex-1 flex flex-col h-screen overflow-y-auto pb-16 md:pb-0 relative z-10 bg-transparent">
        <Topbar />
        {children}
      </main>
    </div>
  );
}
