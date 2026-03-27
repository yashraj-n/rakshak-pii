"use client";

import React from "react";

export function Topbar() {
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
          <img
            alt="User Avatar"
            className="w-8 h-8 rounded-full border border-primary/20 group-hover:border-primary/50 transition-all object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRqaUZmfyunKWhb1fIFD42sRVEBzuNy6U5TUADQTkqW5ptdT9mzBMKb5xWf2BaEPmwxZb5IrOAA7kHrWPVhriXhU-MBXcY03ZFxG_RucgyVAyiuctgUr3PTnC6sSULB3uGAdIQg_wxnG9nkE8JJ1RMA2miD6_AjofM8cj026IAOH0u5WdTMkUKIG8bQgZ5UVbxPdaz74As2aL4YJC5MJWsBYyrAdalPBj5uFheagUOZtWSzq0eELKMe3EmQ_VnrH-dIFyHfMo3H7aX"
            referrerPolicy="no-referrer"
          />
          <span className="text-sm font-semibold text-[#dee5ff] hidden sm:inline-block">Admin</span>
        </div>
      </div>
    </header>
  );
}
