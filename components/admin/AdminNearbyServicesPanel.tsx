"use client";

import Image from "next/image";
import { Edit, PlusCircle, Store, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Dispatch, SetStateAction } from "react";
import type { NearbyService } from "@/data/mockData";
import { deleteNearbyService, updateNearbyService } from "@/lib/firestore-service";

type AdminNearbyServicesPanelProps = {
  services: NearbyService[];
  setServices: Dispatch<SetStateAction<NearbyService[]>>;
  onAdd: () => void;
  onEdit: (service: NearbyService) => void;
};

export default function AdminNearbyServicesPanel({
  services,
  setServices,
  onAdd,
  onEdit,
}: AdminNearbyServicesPanelProps) {
  const handleToggleNearbyService = async (id: string, currentStatus: boolean) => {
    try {
      await updateNearbyService(id, { isActive: !currentStatus });
      setServices((prev) =>
        prev.map((ns) => (ns.id === id ? { ...ns, isActive: !currentStatus } : ns)),
      );
    } catch (error) {
      console.error("Failed to toggle nearby service status:", error);
    }
  };

  const handleDeleteNearbyService = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه الخدمة/المحل نهائياً؟")) {
      try {
        await deleteNearbyService(id);
        setServices((prev) => prev.filter((ns) => ns.id !== id));
      } catch (error) {
        console.error("Failed to delete nearby service:", error);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="animate-in fade-in duration-700"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
        <h2 className="text-4xl font-black text-slate-900">
          إدارة <span className="text-primary">الخدمات والمحلات القريبة</span>
        </h2>
        <button
          onClick={onAdd}
          className="bg-primary text-white px-10 py-5 rounded-[1.5rem] font-black flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/30"
        >
          <PlusCircle size={24} />
          إضافة خدمة/محل جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((ns) => (
          <div
            key={ns.id}
            className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden hover:border-primary/40 transition-all group shadow-sm flex flex-col justify-between"
          >
            <div className="relative h-48 w-full overflow-hidden bg-slate-100">
              <Image
                src={ns.image}
                alt={ns.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <span
                  className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border ${
                    ns.isActive
                      ? "bg-emerald-500/90 text-white border-emerald-400/20"
                      : "bg-slate-500/90 text-white border-slate-400/20"
                  }`}
                >
                  {ns.isActive ? "نشط" : "معطل"}
                </span>
                {ns.discount && (
                  <span className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border bg-orange-500/90 text-white border-orange-400/20">
                    {ns.discount}
                  </span>
                )}
              </div>
              <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1 rounded-lg text-[10px] font-black">
                {ns.category === "restaurant" && "مطعم"}
                {ns.category === "cafe" && "مقهى"}
                {ns.category === "supermarket" && "سوبرماركت"}
                {ns.category === "laundry" && "مغسلة ملابس"}
                {ns.category === "other" && "أخرى"}
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between">
              <div className="mb-6">
                <h4 className="text-lg font-black text-slate-900 mb-2 line-clamp-2">
                  {ns.name}
                </h4>
                <p className="text-slate-500 font-bold text-xs line-clamp-2 mb-3 leading-relaxed">
                  {ns.description}
                </p>
                <p className="text-slate-400 font-bold text-xs truncate">
                  📍 {ns.address}
                </p>
                {(ns.phone || ns.whatsapp) && (
                  <div className="flex gap-4 mt-3 text-xs font-bold text-slate-600">
                    {ns.phone && <span>📞 {ns.phone}</span>}
                    {ns.whatsapp && <span>💬 {ns.whatsapp}</span>}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleNearbyService(ns.id, ns.isActive)}
                  className={`flex-1 py-3 text-xs font-black rounded-xl transition-all border ${
                    ns.isActive
                      ? "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      : "bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-500/20 hover:scale-102"
                  }`}
                >
                  {ns.isActive ? "تعطيل" : "تفعيل"}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(ns)}
                  className="px-4 py-3 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-100 transition-all flex items-center justify-center"
                >
                  <Edit size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteNearbyService(ns.id)}
                  className="px-4 py-3 bg-red-500/5 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-500/10 flex items-center justify-center"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {services.length === 0 && (
          <div className="col-span-full py-20 text-center opacity-30">
            <Store size={48} className="mx-auto mb-4" />
            <p className="text-2xl font-black">لا توجد خدمات مضافة حالياً</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
