"use client";

import { Bell, Menu, Search } from "lucide-react";
import type { Listing } from "@/data/mockData";

type AdminHeaderProps = {
  searchQuery: string;
  listings: Listing[];
  onSearchChange: (value: string) => void;
  onOpenSidebar: () => void;
};

export default function AdminHeader({
  searchQuery,
  listings,
  onSearchChange,
  onOpenSidebar,
}: AdminHeaderProps) {
  return (
    <header className="h-24 border-b border-slate-200 px-6 lg:px-10 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-xl z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenSidebar}
          className="p-3 bg-white/5 rounded-xl text-slate-400 lg:hidden hover:text-white transition-colors"
        >
          <Menu size={24} />
        </button>
        <div className="flex items-center gap-6 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-3 w-full max-w-[450px] hidden sm:flex focus-within:border-primary/50 transition-all group shadow-sm">
          <Search
            size={20}
            className="text-slate-400 group-focus-within:text-primary"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن عقار..."
            className="bg-transparent border-none outline-none text-sm w-full text-slate-900 placeholder:text-slate-400 font-bold"
          />
        </div>
      </div>
      <div className="flex items-center gap-8">
        <button className="relative p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors border border-white/5">
          <Bell size={22} />
          {listings.some((l) => l.isPending) && (
            <span className="absolute top-2 left-2 w-3 h-3 bg-primary border-2 border-white rounded-full"></span>
          )}
        </button>
        <div className="flex items-center gap-5">
          <div className="text-left md:text-right hidden sm:block">
            <p className="text-sm font-black text-slate-900">
              أدمن جامعة النجاح
            </p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter">
              Super Administrator
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center font-black text-white shadow-xl shadow-primary/20">
            JD
          </div>
        </div>
      </div>
    </header>
  );
}
