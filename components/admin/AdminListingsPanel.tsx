"use client";

import Image from "next/image";
import { PlusCircle, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState, type Dispatch, type SetStateAction } from "react";
import type { Listing, PropertyType } from "@/data/mockData";
import { listingPropertyType, propertyTypeLabel, propertyTypeOptions } from "@/data/propertyTypes";
import { rejectListing } from "@/lib/firestore-service";

type AdminListingsPanelProps = {
  listings: Listing[];
  setListings: Dispatch<SetStateAction<Listing[]>>;
  onAdd: () => void;
};

export default function AdminListingsPanel({
  listings,
  setListings,
  onAdd,
}: AdminListingsPanelProps) {
  const [propertyFilter, setPropertyFilter] = useState<"all" | PropertyType>("all");
  const visibleListings = listings.filter(
    (listing) =>
      propertyFilter === "all" ||
      listingPropertyType(listing.propertyType) === propertyFilter,
  );

  const handleDelete = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذا العقار؟")) {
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
      <div className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-black text-slate-900">
          إدارة <span className="text-primary">الوحدات السكنية</span>
        </h2>
        <button
          onClick={onAdd}
          className="bg-primary text-white px-10 py-5 rounded-[1.5rem] font-black flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/30"
        >
          <PlusCircle size={24} />
          إضافة وحدة جديدة
        </button>
      </div>
      <div className="flex flex-wrap gap-3 mb-8">
        <button type="button" onClick={() => setPropertyFilter("all")} className={`px-4 py-2 rounded-xl text-sm font-black border ${propertyFilter === "all" ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200"}`}>الكل</button>
        {propertyTypeOptions.map((option) => (
          <button key={option.id} type="button" onClick={() => setPropertyFilter(option.id)} className={`px-4 py-2 rounded-xl text-sm font-black border ${propertyFilter === option.id ? "bg-primary text-white border-primary" : "bg-white text-slate-500 border-slate-200"}`}>
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {visibleListings.map((listing) => (
          <div
            key={listing.id}
            className="bg-white border border-slate-200 p-8 rounded-[3rem] flex items-center gap-8 hover:border-primary/40 transition-all group shadow-sm"
          >
            <div className="relative w-40 h-40 rounded-[2rem] overflow-hidden shrink-0 border border-white/10">
              <Image
                src={listing.image}
                alt=""
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              {listing.images && listing.images.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-white text-[10px] font-black pointer-events-none">
                  +{listing.images.length - 1}
                </div>
              )}
            </div>
            <div className="flex-1 flex flex-col h-full justify-between py-2">
              <div>
                <div className="flex justify-between items-start mb-3">
                          <h4 className="text-xl font-black text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                            {listing.title}
                          </h4>
                          <p className="text-[10px] font-black text-primary">{propertyTypeLabel(listing.propertyType)}</p>
                  <span
                    className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      listing.category === "studentesses"
                        ? "bg-pink-600/10 text-pink-600"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {listing.category === "studentesses" ? "FEMALE" : "MALE"}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-500 mb-6">
                  {listing.location}
                </p>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-3xl font-black text-slate-900">
                  {listing.price}{" "}
                  <span className="text-xs text-slate-500 uppercase">ILS</span>
                </span>
                <div className="flex gap-3">
                  <button className="px-6 py-3 bg-slate-50 text-xs font-black rounded-xl hover:bg-slate-100 text-slate-600 transition-all border border-slate-200">
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(listing.id)}
                    className="px-6 py-3 bg-red-500/5 text-red-500 text-xs font-black rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-500/10"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
                {visibleListings.length === 0 && (
          <div className="col-span-full py-20 text-center opacity-30">
            <Search size={48} className="mx-auto mb-4" />
            <p className="text-2xl font-black">لا توجد نتائج تطابق بحثك</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
