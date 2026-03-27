'use client';

import React from 'react';
import { useCurrentUser } from '@/lib/auth/hooks';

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
    <header className="flex justify-between items-center px-8 w-full sticky top-0 z-40 h-16 bg-surface">
      <div className="flex items-center gap-6">
        <div className="relative group hidden sm:block">
          <span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">search</span>
          </span>
          <input
            className="bg-surface-container-highest outline-none border-none rounded-lg pl-10 pr-4 py-1.5 text-sm w-64 focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-on-surface-variant/50 text-on-surface"
            placeholder="Search operations..."
            type="text"
          />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="text-on-surface-variant hover:text-on-surface relative transition-transform active:scale-95">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-surface"></span>
        </button>
        <button className="text-on-surface-variant hover:text-on-surface transition-transform active:scale-95">
          <span className="material-symbols-outlined">chat_bubble_outline</span>
        </button>
        <div className="h-8 w-px bg-outline-variant/50 mx-2"></div>
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-8 h-8 rounded-full border border-primary/20 group-hover:border-primary/50 transition-all bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
            {user ? getInitials(user.fullName) : '··'}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="text-sm font-semibold text-[#dee5ff] leading-tight">
              {user?.fullName ?? 'Loading...'}
            </span>
            {user?.company && (
              <span className="text-[10px] text-on-surface-variant leading-tight">
                {user.company}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
