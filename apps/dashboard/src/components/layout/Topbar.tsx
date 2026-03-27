'use client';

import React from 'react';
import { useCurrentUser } from '@/lib/auth/hooks';
import { Search, Bell } from 'lucide-react';

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Topbar() {
  const { data: user } = useCurrentUser();

  return (
    <header
      className="flex justify-between items-center px-8 w-full sticky top-0 z-40 h-16 border-b border-[#2A2F3A]/20"
      style={{ background: '#0A0A0A' }}
    >
      {/* Search */}
      <div className="flex items-center gap-6">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA0A6]" />
          <input
            className="h-9 w-64 rounded-lg pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-[#9AA0A6]/50 text-[#EDEDED] gold-focus-ring"
            style={{
              background: '#12141A',
              border: '1px solid rgba(42, 47, 58, 0.3)',
            }}
            placeholder="Search threats, employees..."
            type="text"
          />
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button
          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#9AA0A6] hover:text-[#EDEDED] hover:bg-[#1A1D24] transition-all duration-200"
        >
          <Bell className="w-[18px] h-[18px]" />
          {/* Active notification dot */}
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: '#C6A85E', boxShadow: '0 0 6px rgba(198, 168, 94, 0.4)' }}
          />
        </button>

        <div className="h-8 w-px bg-[#2A2F3A]/50 mx-1" />

        {/* Profile */}
        <div className="flex items-center gap-3 cursor-pointer group">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200"
            style={{
              background: 'rgba(198, 168, 94, 0.12)',
              border: '1px solid rgba(198, 168, 94, 0.2)',
              color: '#C6A85E',
            }}
          >
            {user ? getInitials(user.fullName) : '··'}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="text-sm font-semibold leading-tight" style={{ color: '#EDEDED' }}>
              {user?.fullName ?? 'Loading...'}
            </span>
            {user?.company && (
              <span className="text-[10px] leading-tight" style={{ color: '#9AA0A6' }}>
                {user.company}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
