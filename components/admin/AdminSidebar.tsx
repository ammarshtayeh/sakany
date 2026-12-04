"use client";

import Link from "next/link";
import {
  Building2,
  LayoutDashboard,
  Clock,
  Home as HomeIcon,
  Megaphone,
  Store,
  Briefcase,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
};

type AdminSidebarProps = {
  activeTab: string;
  isOpen: boolean;
  pendingCount: number;
  businessPendingCount: number;
  onTabChange: (tabId: string) => void;
  onClose: () => void;
  onLogout: () => void;
};

function getNavItems(
  pendingCount: number,
  businessPendingCount: number,
): NavItem[] {
  return [
    { id: "overview", label: "لوحة التحكم", icon: LayoutDashboard },
    {
      id: "pending",
      label: "طلبات المراجعة",
      icon: Clock,
      count: pendingCount,
    },
    { id: "listings", label: "إدارة الوحدات", icon: HomeIcon },
    { id: "ads", label: "إدارة الإعلانات", icon: Megaphone },
    { id: "nearby", label: "خدمات سكن الطلاب", icon: Store },
    {
      id: "business",
      label: "طلبات الأعمال",
      icon: Briefcase,
      count: businessPendingCount,
    },
    { id: "settings", label: "إعدادات النظام", icon: Settings },
  ];
}

export default function AdminSidebar({
  activeTab,
  isOpen,
  pendingCount,
  businessPendingCount,
  onTabChange,
  onClose,
  onLogout,
}: AdminSidebarProps) {
  const navItems = getNavItems(pendingCount, businessPendingCount);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 right-0 w-80 bg-white border-l border-slate-200 z-50 lg:hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 flex justify-between items-center border-b border-white/5">
                <div className="flex items-center gap-4">
                  <div className="bg-premium-gradient p-3 rounded-2xl text-white shadow-xl shadow-primary/20">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <span className="text-xl font-black text-slate-900 leading-none">
                      لوحة الإدارة
                    </span>
                    <span className="block text-[8px] text-primary font-bold uppercase tracking-widest mt-0.5">
                      Sakannu Admin
                    </span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 bg-white/5 rounded-xl text-slate-400"
                >
                  <X size={24} />
                </button>
              </div>

              <nav className="flex-1 px-6 py-8 space-y-3">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl transition-colors font-bold text-base ${
                      activeTab === item.id
                        ? "bg-primary text-white shadow-lg shadow-primary/25"
                        : "text-slate-800 hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <item.icon size={20} />
                      {item.label}
                    </div>
                  </button>
                ))}
              </nav>

              <div className="p-8 border-t border-white/5">
                <button
                  onClick={onLogout}
                  className="flex items-center gap-4 text-red-500 font-black w-full px-6 transition-colors"
                >
                  <LogOut size={20} />
                  خروج آمن
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <aside className="w-80 bg-white border-l border-slate-200 flex flex-col hidden lg:flex">
        <div className="p-10">
          <Link href="/" className="flex items-center gap-4 group">
            <div className="bg-premium-gradient p-3 rounded-2xl text-white shadow-xl shadow-primary/20 group-hover:scale-110 transition-transform">
              <Building2 size={28} />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black text-slate-900 leading-none">
                لوحة الإدارة
              </span>
              <span className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">
                Site Administration
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-6 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl transition-colors font-bold text-base ${
                activeTab === item.id
                  ? "bg-primary text-white shadow-2xl shadow-primary/30"
                  : "text-slate-500 hover:bg-slate-50 hover:text-primary"
              }`}
            >
              <div className="flex items-center gap-4">
                <item.icon size={20} />
                {item.label}
              </div>
              {item.count !== undefined && item.count > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${activeTab === item.id ? "bg-white text-primary" : "bg-primary text-white"}`}
                >
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-white/5">
          <button
            onClick={onLogout}
            className="flex items-center gap-4 text-red-500 hover:text-red-400 font-black w-full px-6 transition-colors"
          >
            <LogOut size={20} />
            خروج آمن
          </button>
        </div>
      </aside>
    </>
  );
}
