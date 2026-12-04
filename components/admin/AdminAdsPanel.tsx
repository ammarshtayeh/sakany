"use client";

import Image from "next/image";
import { Megaphone, PlusCircle, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Dispatch, SetStateAction } from "react";
import type { Ad } from "@/data/mockData";
import { deleteAd, updateAd } from "@/lib/firestore-service";

type AdminAdsPanelProps = {
  ads: Ad[];
  setAds: Dispatch<SetStateAction<Ad[]>>;
  onAdd: () => void;
};

export default function AdminAdsPanel({
  ads,
  setAds,
  onAdd,
}: AdminAdsPanelProps) {
  const handleToggleAd = async (id: string, currentStatus: boolean) => {
    try {
      await updateAd(id, { isActive: !currentStatus });
      setAds((prev) =>
        prev.map((ad) => (ad.id === id ? { ...ad, isActive: !currentStatus } : ad)),
      );
    } catch (error) {
      console.error("Failed to toggle ad status:", error);
    }
  };

  const handleDeleteAd = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا الإعلان؟")) {
      try {
        await deleteAd(id);
        setAds((prev) => prev.filter((ad) => ad.id !== id));
      } catch (error) {
        console.error("Failed to delete ad:", error);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="animate-in fade-in duration-700"
    >
      <div className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-black text-slate-900">
          إدارة <span className="text-primary">الإعلانات والبنرات</span>
        </h2>
        <button
          onClick={onAdd}
          className="bg-primary text-white px-10 py-5 rounded-[1.5rem] font-black flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/30"
        >
          <PlusCircle size={24} />
          إضافة إعلان جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {ads.map((ad) => (
          <div
            key={ad.id}
            className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden hover:border-primary/40 transition-all group shadow-sm flex flex-col justify-between"
          >
            <div className="relative h-48 w-full overflow-hidden bg-slate-100">
              <Image
                src={ad.imageUrl}
                alt={ad.title}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                <span
                  className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border ${
                    ad.isActive
                      ? "bg-emerald-500/90 text-white border-emerald-400/20"
                      : "bg-slate-500/90 text-white border-slate-400/20"
                  }`}
                >
                  {ad.isActive ? "نشط" : "معطل"}
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between">
              <div className="mb-6">
                <h4 className="text-lg font-black text-slate-900 mb-2 line-clamp-2">
                  {ad.title}
                </h4>
                {ad.linkUrl && (
                  <p className="text-xs font-bold text-primary truncate">
                    الرابط: {ad.linkUrl}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleToggleAd(ad.id, ad.isActive)}
                  className={`flex-1 py-3 text-xs font-black rounded-xl transition-all border ${
                    ad.isActive
                      ? "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      : "bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-500/20 hover:scale-102"
                  }`}
                >
                  {ad.isActive ? "تعطيل" : "تفعيل"}
                </button>
                <button
                  onClick={() => handleDeleteAd(ad.id)}
                  className="px-4 py-3 bg-red-500/5 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-500/10"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {ads.length === 0 && (
          <div className="col-span-full py-20 text-center opacity-30">
            <Megaphone size={48} className="mx-auto mb-4" />
            <p className="text-2xl font-black">لا توجد إعلانات حالياً</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
