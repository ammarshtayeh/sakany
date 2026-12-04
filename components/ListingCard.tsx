"use client";

import { listingPropertyType, propertyTypeLabel } from "@/data/propertyTypes";
import type { Listing } from "@/data/mockData";
import {
  MapPin,
  ArrowRight,
  Wifi,
  Wind,
  ShieldCheck,
  Bed,
  Bath,
  Maximize,
  Heart,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import StarRating from "./StarRating";
import { useState } from "react";

interface ListingCardProps {
  listing: Listing;
}

function readFavoriteListings(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedFavorites = localStorage.getItem("fav_listings");
  if (!storedFavorites) {
    return [];
  }

  const parsedFavorites: unknown = JSON.parse(storedFavorites);
  return Array.isArray(parsedFavorites)
    ? parsedFavorites.filter(
        (favoriteId): favoriteId is string => typeof favoriteId === "string",
      )
    : [];
}

export default function ListingCard({ listing }: ListingCardProps) {
  const isStudentesses = listing.category === "studentesses";
  const propertyType = listingPropertyType(listing.propertyType);
  const badgeLabel =
    propertyType === "student_housing"
      ? isStudentesses
        ? "سكن طالبات"
        : "سكن طلاب"
      : propertyTypeLabel(propertyType);
  const [isFavorite, setIsFavorite] = useState(() =>
    readFavoriteListings().includes(listing.id),
  );

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const favs = readFavoriteListings();
      let newFavs: string[];
      if (favs.includes(listing.id)) {
        newFavs = favs.filter((id) => id !== listing.id);
        setIsFavorite(false);
      } else {
        newFavs = [...favs, listing.id];
        setIsFavorite(true);
      }
      localStorage.setItem("fav_listings", JSON.stringify(newFavs));
      window.dispatchEvent(new Event("fav_listings_changed"));
    }
  };

  // Calculate average rating
  const averageRating = listing.reviews?.length
    ? listing.reviews.reduce((acc, r) => acc + r.rating, 0) /
      listing.reviews.length
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`group bg-white dark:bg-card border border-border rounded-[1.75rem] overflow-hidden hover:border-primary/40 transition-all shadow-[0_16px_36px_-24px_rgba(16,32,39,0.45)] hover:-translate-y-1 ${
        isStudentesses ? "theme-pink" : ""
      }`}
    >
      <Link href={`/listing/${listing.id}`}>
        <div className="relative h-64 overflow-hidden">
          <Image
            src={listing.image}
            alt={listing.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

          <div className="absolute top-4 right-4 flex gap-2">
            <span
              className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                isStudentesses
                  ? "bg-primary text-white"
                  : "bg-primary text-white"
              }`}
            >
              {badgeLabel}
            </span>
            <span className="px-4 py-2 bg-white border border-white rounded-xl text-sm font-bold text-slate-900">
              {listing.status === "available" ? "متاح" : "محجوز"}
            </span>
          </div>

          {/* Favorite button */}
          <button
            onClick={toggleFavorite}
            className={`absolute top-4 left-4 w-12 h-12 flex items-center justify-center rounded-2xl border transition-colors ${
              isFavorite
                ? "bg-red-500/90 border-red-400/50 text-white scale-110"
                : "bg-white/20 border-white/20 text-white hover:bg-red-500/70 hover:border-red-400/50"
            }`}
            aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          >
            <Heart
              size={16}
              className={`transition-all duration-300 ${isFavorite ? "fill-current" : ""}`}
            />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
            <div className="flex gap-3">
              {listing.features.slice(0, 2).map((feat, i) => (
                <div
                  key={i}
                  className="p-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-lg text-white"
                >
                  {feat.includes("إنترنت") ? (
                    <Wifi size={14} />
                  ) : feat.includes("تكييف") ? (
                    <Wind size={14} />
                  ) : (
                    <ShieldCheck size={14} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[10px] md:text-xs font-bold mb-3">
            <MapPin size={14} className="text-primary" />
            <span className="line-clamp-1">{listing.location}</span>
          </div>

          {/* Rating */}
          {averageRating > 0 && (
            <div className="mb-3">
              <StarRating
                rating={averageRating}
                readonly
                size={16}
                showCount
                count={listing.reviews?.length || 0}
              />
            </div>
          )}

          <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-foreground mb-4 line-clamp-2 group-hover:text-primary transition-colors">
            {listing.title}
          </h3>

          <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100 dark:border-border">
            <div className="flex gap-3 md:gap-4">
              {listing.beds && (
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Bed size={14} className="md:w-4 md:h-4 text-primary/50" />
                  <span className="text-xs md:text-sm font-bold">
                    {listing.beds}
                  </span>
                </div>
              )}
              {listing.bathrooms && (
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Bath size={14} className="md:w-4 md:h-4 text-primary/50" />
                  <span className="text-xs md:text-sm font-bold">
                    {listing.bathrooms}
                  </span>
                </div>
              )}
              {listing.sqft && (
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Maximize
                    size={14}
                    className="md:w-4 md:h-4 text-primary/50"
                  />
                  <span className="text-xs md:text-sm font-bold">
                    {listing.sqft}م²
                  </span>
                </div>
              )}
            </div>
            <div className="text-slate-500 text-[10px] md:text-xs font-black">
              {propertyType === "office"
                ? "مكتب"
                : propertyType === "warehouse"
                  ? "مستودع"
                  : listing.type === "room"
                    ? "غرفة"
                    : listing.type === "studio"
                      ? "استوديو"
                      : "شقة"}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm text-slate-600 dark:text-slate-300 font-semibold">
                {propertyType === "property_sale" ? "سعر البيع" : "السعر الشهري"}
              </span>
              <span className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-foreground">
                {listing.price}{" "}
                <span className="text-xs text-primary font-bold">₪</span>
              </span>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-premium-gradient flex items-center justify-center text-white shadow-xl shadow-primary/20 group-hover:scale-110 transition-all">
              <ArrowRight size={20} className="md:w-6 md:h-6" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
