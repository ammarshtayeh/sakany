"use client";

import { Image as ImageIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type AdminAddListingModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function AdminAddListingModal({
  isOpen,
  onClose,
}: AdminAddListingModalProps) {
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
            className="relative bg-white border border-border w-full max-w-2xl rounded-[2rem] p-8 md:p-10 shadow-[0_24px_60px_-24px_rgba(16,32,39,0.45)] overflow-y-auto max-h-[90vh]"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-black text-slate-900">
                إضافة <span className="text-primary">وحدة جديدة</span>
              </h3>
              <button
                onClick={onClose}
                className="p-3 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-colors text-slate-500"
              >
                <X size={24} />
              </button>
            </div>

            <form
              className="space-y-6"
              onSubmit={(e) => {
                e.preventDefault();
                onClose();
                alert("تمت الإضافة كطلب معلق (للأغراض التجريبية)");
              }}
            >
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 mr-2">
                    اسم العقار
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً: شقة فاخرة رفيديا"
                    className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 mr-2">
                    الموقع في نابلس
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً: شارع تونس"
                    className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 mr-2">
                    السعر (شيكل)
                  </label>
                  <input
                    type="number"
                    placeholder="1500"
                    className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 mr-2">
                    الفئة
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all appearance-none"
                    required
                  >
                    <option value="students">طلاب</option>
                    <option value="studentesses">طالبات</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 mr-2">
                    النوع
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all appearance-none"
                    required
                  >
                    <option value="apartment">شقة</option>
                    <option value="room">غرفة</option>
                    <option value="studio">استوديو</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 mr-2">
                  الوصف
                </label>
                <textarea
                  placeholder="اكتب تفاصيل العقار هنا..."
                  rows={4}
                  className="w-full bg-slate-50 border border-border rounded-2xl px-6 py-4 text-slate-900 focus:border-primary outline-none transition-all"
                  required
                ></textarea>
              </div>

              <div className="p-8 border-2 border-dashed border-border rounded-[2rem] flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-all cursor-pointer group bg-slate-50">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-primary transition-colors">
                  <ImageIcon size={32} />
                </div>
                <p className="text-slate-500 font-bold">
                  اسحب صور العقار هنا أو انقر للرفع
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-premium-gradient py-5 rounded-[1.5rem] font-black text-xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-white"
              >
                نشر العقار الآن
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
