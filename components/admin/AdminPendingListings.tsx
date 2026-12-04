"use client";

import Image from "next/image";
import { CheckCircle2, Image as ImageIcon, MapPin, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useState, type Dispatch, type SetStateAction } from "react";
import type { Listing, PropertyType } from "@/data/mockData";
import { listingPropertyType, propertyTypeLabel, propertyTypeOptions } from "@/data/propertyTypes";
import { approveListing, rejectListing } from "@/lib/firestore-service";

type AdminPendingListingsProps = {
  listings: Listing[];
  setListings: Dispatch<SetStateAction<Listing[]>>;
};

export default function AdminPendingListings({
  listings,
  setListings,
}: AdminPendingListingsProps) {
  const [propertyFilter, setPropertyFilter] = useState<"all" | PropertyType>("all");
  const visibleListings = listings.filter(
    (listing) =>
      propertyFilter === "all" ||
      listingPropertyType(listing.propertyType) === propertyFilter,
  );

  const handleApprove = async (id: string) => {
    await approveListing(id);
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isPending: false } : l)),
    );
  };

  const handleReject = async (id: string) => {
    if (confirm("هل أنت متأكد من رفض هذا الطلب؟ سيتم حذفه من النظام.")) {
      await rejectListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="animate-in fade-in duration-700"
    >
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-4xl font-black text-slate-900">
          طلبات <span className="text-primary">المراجعة</span>
        </h2>
        <div className="px-6 py-2 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-xl text-sm font-black">
          {visibleListings.length} طلبات بانتظار قرارك
        </div>
      </div>
      <div className="flex flex-wrap gap-3 mb-8">
        <button type="button" onClick={() => setPropertyFilter("all")} className={`px-4 py-2 rounded-xl text-sm font-black border ${propertyFilter === "all" ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200"}`}>الكل</button>
        {propertyTypeOptions.map((option) => (
          <button key={option.id} type="button" onClick={() => setPropertyFilter(option.id)} className={`px-4 py-2 rounded-xl text-sm font-black border ${propertyFilter === option.id ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200"}`}>
            {option.label}
          </button>
        ))}
      </div>

      <div className="space-y-6">
                {visibleListings.map((listing) => (
          <div
            key={listing.id}
            className="bg-white border border-slate-200 p-8 rounded-[2.5rem] flex flex-col md:flex-row gap-8 hover:border-primary/50 transition-all group shadow-sm"
          >
            <div className="relative w-full md:w-64 h-48 rounded-[2rem] overflow-hidden shrink-0 border border-white/10 self-center group-hover:scale-[1.02] transition-transform duration-500">
              <Image src={listing.image} alt="" fill className="object-cover" />
              {listing.images && listing.images.length > 1 && (
                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-black flex items-center gap-1">
                  <ImageIcon size={12} />+{listing.images.length - 1}
                </div>
              )}
            </div>
            <div className="flex-1 flex flex-col justify-between py-2">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                            <h4 className="text-2xl font-black text-slate-900 mb-1">
                              {listing.title}
                            </h4>
                            <p className="text-xs font-black text-primary mb-1">
                              {propertyTypeLabel(listing.propertyType)}
                            </p>
                    <p className="text-slate-600 font-bold flex items-center gap-2">
                      <MapPin size={16} className="text-primary" />{" "}
                      {listing.location}
                    </p>
                  </div>
                  <span
                    className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest ${
                      listing.category === "studentesses"
                        ? "bg-pink-600/10 text-pink-600"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {listing.category === "studentesses" ? "FEMALE" : "MALE"}
                  </span>
                </div>
                <p className="text-slate-600 font-bold line-clamp-2 leading-relaxed mb-6">
                  {listing.description}
                </p>
                <div className="flex gap-10 border-t border-slate-100 pt-6">
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">
                      صاحب العقار
                    </p>
                    <p className="text-slate-900 font-black">
                      {listing.ownerName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">
                      التواصل
                    </p>
                    <p className="text-slate-900 font-black">
                      {listing.ownerPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">
                      السعر المعروض
                    </p>
                    <p className="text-primary text-xl font-black">
                      {listing.price} ₪
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex md:flex-col gap-4 justify-center">
              <button
                onClick={() => handleApprove(listing.id)}
                className="flex-1 bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black transition-all hover:scale-105 shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={20} />
                موافقة
              </button>
              <button
                onClick={() => handleReject(listing.id)}
                className="flex-1 bg-slate-50 text-red-600 border border-red-200 px-8 py-4 rounded-2xl font-black transition-all hover:bg-red-50 flex items-center justify-center gap-2"
              >
                <XCircle size={20} />
                رفض
              </button>
            </div>
          </div>
        ))}
                {visibleListings.length === 0 && (
          <div className="py-20 text-center opacity-30 flex flex-col items-center">
            <CheckCircle2 size={64} className="mb-4 text-emerald-500" />
            <p className="text-2xl font-black">لا توجد طلبات معلقة حالياً</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
