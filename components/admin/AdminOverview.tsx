"use client";

import { useMemo } from "react";
import { Briefcase, Building2, Clock, PlusCircle, Users } from "lucide-react";
import { motion } from "framer-motion";
import type { BusinessRequest, Listing } from "@/data/mockData";

type AdminOverviewProps = {
  listings: Listing[];
  businessRequests: BusinessRequest[];
};

export default function AdminOverview({
  listings,
  businessRequests,
}: AdminOverviewProps) {
  const stats = useMemo(
    () => [
      {
        label: "إجمالي العقارات",
        value: listings.filter((l) => !l.isPending).length,
        icon: Building2,
        color: "text-primary",
        bg: "bg-primary/10",
      },
      {
        label: "طلاب مسجلين",
        value: "+540",
        icon: Users,
        color: "text-emerald-600",
        bg: "bg-emerald-500/10",
      },
      {
        label: "طلبات في الانتظار",
        value: listings.filter((l) => l.isPending).length,
        icon: Clock,
        color: "text-amber-600",
        bg: "bg-amber-500/10",
      },
      {
        label: "طلبات الأعمال",
        value: businessRequests.filter((r) => r.status === "pending").length,
        icon: Briefcase,
        color: "text-violet-600",
        bg: "bg-violet-500/10",
      },
    ],
    [businessRequests, listings],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="animate-in fade-in duration-700"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
        <h2 className="text-4xl font-black text-slate-900">
          نظرة <span className="text-primary">عامة</span>
        </h2>
        <button
          onClick={() => {
            const shareUrl = `${window.location.origin}/owner/submit`;
            navigator.clipboard.writeText(shareUrl);
            alert(`📋 تم نسخ رابط استمارة الملاك لمشاركته:\n${shareUrl}`);
          }}
          className="bg-primary text-white font-black text-sm px-6 py-4 rounded-2xl hover:scale-[1.03] active:scale-[0.97] transition-all shadow-xl shadow-primary/20 flex items-center gap-3 cursor-pointer"
        >
          <PlusCircle size={20} />
          نسخ رابط استمارة الملاك 🔗
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200 p-8 rounded-[2.5rem] hover:border-primary/30 transition-all group shadow-sm"
          >
            <div className="flex justify-between items-start mb-6">
              <div
                className={`p-4 rounded-2xl transition-transform group-hover:scale-110 ${stat.bg} ${stat.color}`}
              >
                <stat.icon size={28} />
              </div>
              <span className="text-xs text-emerald-500 font-black bg-emerald-500/10 px-3 py-1 rounded-full">
                +12%
              </span>
            </div>
            <p className="text-slate-500 text-sm font-bold mb-2 uppercase tracking-widest">
              {stat.label}
            </p>
            <p className="text-4xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-2xl font-black text-slate-900">
            إحصائيات الإشغال بالمدينة
          </h3>
          <button className="text-primary text-sm font-black hover:underline uppercase tracking-widest">
            عرض كامل البيانات
          </button>
        </div>
        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            {[
              { area: "رفيديا", count: 45, color: "bg-primary" },
              { area: "شارع تونس", count: 28, color: "bg-primary/80" },
              { area: "المخفية", count: 32, color: "bg-primary/60" },
              { area: "الأكاديمية", count: 15, color: "bg-primary/40" },
            ].map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-slate-900">{item.area}</span>
                  <span className="text-slate-500">{item.count}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.count}%` }}
                    className={`h-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="bg-primary/5 rounded-[2rem] border border-primary/10 p-8 flex flex-col justify-center text-center">
            <Users size={48} className="text-primary mx-auto mb-4" />
            <h4 className="text-2xl font-black text-slate-900 mb-2">
              تفاعل الطلاب
            </h4>
            <p className="text-slate-600 font-bold leading-relaxed">
              هناك زيادة بنسبة <span className="text-emerald-600">22%</span> في
              البحث عن سكنات الطالبات هذا الأسبوع مقارنة بالشهر الماضي.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
