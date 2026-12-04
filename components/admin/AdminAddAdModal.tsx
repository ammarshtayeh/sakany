"use client";

import { Megaphone, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dispatch, SetStateAction } from "react";
import type { Ad } from "@/data/mockData";
import { addAd } from "@/lib/firestore-service";

type AdminAddAdModalProps = {
  isOpen: boolean;
  onClose: () => void;
  adTitle: string;
  adImageUrl: string;
  adLinkUrl: string;
  isAdSubmitting: boolean;
  setAdTitle: (value: string) => void;
  setAdImageUrl: (value: string) => void;
  setAdLinkUrl: (value: string) => void;
  setIsAdSubmitting: (value: boolean) => void;
  setAds: Dispatch<SetStateAction<Ad[]>>;
};

export default function AdminAddAdModal({
  isOpen,
  onClose,
  adTitle,
  adImageUrl,
  adLinkUrl,
  isAdSubmitting,
  setAdTitle,
  setAdImageUrl,
  setAdLinkUrl,
  setIsAdSubmitting,
  setAds,
}: AdminAddAdModalProps) {
  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle || !adImageUrl) {
      alert("يرجى ملء جميع الحقول الإلزامية");
      return;
    }
    setIsAdSubmitting(true);
    try {
      const newAdId = await addAd({
        title: adTitle,
        imageUrl: adImageUrl,
        linkUrl: adLinkUrl || undefined,
        isActive: true,
      });

      const newAd: Ad = {
        id: newAdId,
        title: adTitle,
        imageUrl: adImageUrl,
        linkUrl: adLinkUrl || undefined,
        isActive: true,
      };

      setAds((prev) => [newAd, ...prev]);
      onClose();
      setAdTitle("");
      setAdImageUrl("");
      setAdLinkUrl("");
    } catch (error) {
      console.error("Failed to add ad:", error);
    } finally {
      setIsAdSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white/90 backdrop-blur-2xl border border-slate-200/80 rounded-[2.5rem] p-10 shadow-2xl flex flex-col"
          >
            <div className="flex justify-between items-center mb-8 bg-slate-50/50 p-2 rounded-xl">
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <Megaphone className="text-primary animate-bounce" />
                إضافة إعلان ترويجي جديد
              </h3>
              <button
                onClick={onClose}
                className="p-3 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleAddAd} className="space-y-6">
              <div>
                <label className="block text-sm font-black text-slate-700 mb-2">العنوان الترويجي *</label>
                <input
                  type="text"
                  required
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  placeholder="مثال: خصم 15% للطلاب الجدد"
                  className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
                />
              </div>

              <div>
                <label className="block text-sm font-black text-slate-700 mb-2">رابط صورة الإعلان *</label>
                <input
                  type="url"
                  required
                  value={adImageUrl}
                  onChange={(e) => setAdImageUrl(e.target.value)}
                  placeholder="أدخل رابط صورة الإعلان"
                  className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
                />
              </div>

              <div>
                <label className="block text-sm font-black text-slate-700 mb-2">رابط التوجيه عند النقر (اختياري)</label>
                <input
                  type="text"
                  value={adLinkUrl}
                  onChange={(e) => setAdLinkUrl(e.target.value)}
                  placeholder="مثال: /students أو رابط خارجي"
                  className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-4 border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isAdSubmitting}
                  className="flex-1 py-4 bg-premium-gradient rounded-2xl font-black text-white hover:scale-102 transition-all shadow-xl shadow-primary/20"
                >
                  {isAdSubmitting ? "جاري الإضافة..." : "حفظ ونشر الإعلان"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
