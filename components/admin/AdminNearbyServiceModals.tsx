"use client";

import { Store, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Dispatch, SetStateAction } from "react";
import type { NearbyService, NearbyServiceCategory } from "@/data/mockData";
import { addNearbyService, updateNearbyService } from "@/lib/firestore-service";

type NearbyFormFields = {
  nsName: string;
  nsCategory: NearbyServiceCategory;
  nsImage: string;
  nsDescription: string;
  nsPhone: string;
  nsWhatsapp: string;
  nsAddress: string;
  nsDiscount: string;
  setNsName: (value: string) => void;
  setNsCategory: (value: NearbyServiceCategory) => void;
  setNsImage: (value: string) => void;
  setNsDescription: (value: string) => void;
  setNsPhone: (value: string) => void;
  setNsWhatsapp: (value: string) => void;
  setNsAddress: (value: string) => void;
  setNsDiscount: (value: string) => void;
};

type AdminNearbyServiceModalsProps = NearbyFormFields & {
  isAddOpen: boolean;
  isEditOpen: boolean;
  isSubmitting: boolean;
  editingService: NearbyService | null;
  setIsAddOpen: (value: boolean) => void;
  setIsEditOpen: (value: boolean) => void;
  setEditingService: (service: NearbyService | null) => void;
  setIsSubmitting: (value: boolean) => void;
  setServices: Dispatch<SetStateAction<NearbyService[]>>;
  resetForm: () => void;
};

function NearbyServiceFields({
  nsName,
  nsCategory,
  nsImage,
  nsDescription,
  nsPhone,
  nsWhatsapp,
  nsAddress,
  nsDiscount,
  setNsName,
  setNsCategory,
  setNsImage,
  setNsDescription,
  setNsPhone,
  setNsWhatsapp,
  setNsAddress,
  setNsDiscount,
}: NearbyFormFields) {
  return (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">اسم المحل/الخدمة *</label>
          <input
            type="text"
            required
            value={nsName}
            onChange={(e) => setNsName(e.target.value)}
            placeholder="مثال: مطعم شاورما العالي"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
          />
        </div>

        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">التصنيف *</label>
          <select
            value={nsCategory}
            onChange={(e) => setNsCategory(e.target.value as NearbyServiceCategory)}
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
          >
            <option value="restaurant">مطعم</option>
            <option value="cafe">مقهى</option>
            <option value="supermarket">سوبرماركت</option>
            <option value="laundry">مغسلة ملابس</option>
            <option value="other">خدمة أخرى</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">رابط صورة المحل *</label>
          <input
            type="url"
            required
            value={nsImage}
            onChange={(e) => setNsImage(e.target.value)}
            placeholder="أدخل رابط صورة المحل أو الشعار"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
          />
        </div>

        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">العنوان بالتفصيل *</label>
          <input
            type="text"
            required
            value={nsAddress}
            onChange={(e) => setNsAddress(e.target.value)}
            placeholder="مثال: رفيديا - شارع تونس - قرب سوبرماركت البكيري"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">رقم الهاتف (اختياري)</label>
          <input
            type="text"
            value={nsPhone}
            onChange={(e) => setNsPhone(e.target.value)}
            placeholder="059xxxxxxx"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950 text-left"
          />
        </div>

        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">رقم الواتساب (اختياري)</label>
          <input
            type="text"
            value={nsWhatsapp}
            onChange={(e) => setNsWhatsapp(e.target.value)}
            placeholder="97059xxxxxxx"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950 text-left"
          />
        </div>

        <div>
          <label className="block text-sm font-black text-slate-700 mb-2">خصم الطلاب أو العرض</label>
          <input
            type="text"
            value={nsDiscount}
            onChange={(e) => setNsDiscount(e.target.value)}
            placeholder="مثال: خصم 10% للطلاب"
            className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-black text-slate-700 mb-2">الوصف والخدمات المقدمة *</label>
        <textarea
          required
          rows={4}
          value={nsDescription}
          onChange={(e) => setNsDescription(e.target.value)}
          placeholder="اكتب وصفاً موجزاً للمحل والخدمات والعروض التي يقدمها للطلاب..."
          className="w-full px-5 py-4 border border-slate-200 rounded-2xl bg-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-bold text-slate-950"
        />
      </div>
    </>
  );
}

export default function AdminNearbyServiceModals(props: AdminNearbyServiceModalsProps) {
  const {
    isAddOpen,
    isEditOpen,
    isSubmitting,
    editingService,
    setIsAddOpen,
    setIsEditOpen,
    setEditingService,
    setIsSubmitting,
    setServices,
    resetForm,
    nsName,
    nsCategory,
    nsImage,
    nsDescription,
    nsPhone,
    nsWhatsapp,
    nsAddress,
    nsDiscount,
  } = props;

  const closeEdit = () => {
    setIsEditOpen(false);
    setEditingService(null);
  };

  const handleAddNearbyService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nsName || !nsImage || !nsAddress || !nsDescription) {
      alert("يرجى ملء جميع الحقول الإلزامية");
      return;
    }
    setIsSubmitting(true);
    try {
      const newServiceId = await addNearbyService({
        name: nsName,
        category: nsCategory,
        image: nsImage,
        description: nsDescription,
        phone: nsPhone || undefined,
        whatsapp: nsWhatsapp || undefined,
        address: nsAddress,
        discount: nsDiscount || undefined,
        isActive: true,
      });

      const newService: NearbyService = {
        id: newServiceId,
        name: nsName,
        category: nsCategory,
        image: nsImage,
        description: nsDescription,
        phone: nsPhone || undefined,
        whatsapp: nsWhatsapp || undefined,
        address: nsAddress,
        discount: nsDiscount || undefined,
        isActive: true,
      };

      setServices((prev) => [newService, ...prev]);
      setIsAddOpen(false);
      resetForm();
    } catch (error) {
      console.error("Failed to add nearby service:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateNearbyService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    if (!nsName || !nsImage || !nsAddress || !nsDescription) {
      alert("يرجى ملء جميع الحقول الإلزامية");
      return;
    }
    setIsSubmitting(true);
    try {
      const updates = {
        name: nsName,
        category: nsCategory,
        image: nsImage,
        description: nsDescription,
        phone: nsPhone || undefined,
        whatsapp: nsWhatsapp || undefined,
        address: nsAddress,
        discount: nsDiscount || undefined,
      };

      await updateNearbyService(editingService.id, updates);

      setServices((prev) =>
        prev.map((service) =>
          service.id === editingService.id ? { ...service, ...updates } : service,
        ),
      );
      setIsEditOpen(false);
      setEditingService(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update nearby service:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white/90 backdrop-blur-2xl border border-slate-200/80 rounded-[2.5rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-8 bg-slate-50/50 p-3 rounded-2xl">
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3 text-right">
                  <Store className="text-primary animate-bounce animate-duration-1000" />
                  إضافة خدمة أو محل جديد
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="p-3 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleAddNearbyService} className="space-y-6 text-right">
                <NearbyServiceFields {...props} />
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-4 border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-4 bg-premium-gradient rounded-2xl font-black text-white hover:scale-102 transition-all shadow-xl shadow-primary/20"
                  >
                    {isSubmitting ? "جاري الإضافة..." : "حفظ ونشر الخدمة"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeEdit}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white/90 backdrop-blur-2xl border border-slate-200/80 rounded-[2.5rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-8 bg-slate-50/50 p-3 rounded-2xl">
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3 text-right">
                  <Store className="text-primary animate-bounce animate-duration-1000" />
                  تعديل بيانات الخدمة/المحل
                </h3>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="p-3 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleUpdateNearbyService} className="space-y-6 text-right">
                <NearbyServiceFields {...props} />
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={closeEdit}
                    className="flex-1 py-4 border border-slate-200 rounded-2xl font-black text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-4 bg-premium-gradient rounded-2xl font-black text-white hover:scale-102 transition-all shadow-xl shadow-primary/20"
                  >
                    {isSubmitting ? "جاري الحفظ..." : "حفظ التعديلات"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
