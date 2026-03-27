"use client";

import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0A0A0A' }}>
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-y-auto pb-16 md:pb-0 relative" style={{ background: '#0A0A0A' }}>
        <Topbar />
        {children}
      </main>
    </div>
  );
}
