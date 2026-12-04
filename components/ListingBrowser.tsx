"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Compass, Filter, Heart, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import StudentHousingGuide from "@/components/StudentHousingGuide";
import ListingCard from "@/components/ListingCard";
import type { Listing, PropertyType } from "@/data/mockData";
import { cities, universities } from "@/data/locations";
import { getListings } from "@/lib/firestore-service";

type ListingBrowserProps = {
  title: ReactNode;
  description: string;
  eyebrow: string;
  propertyType: PropertyType;
  category?: "students" | "studentesses";
  priceCap?: number;
  accent?: "primary" | "pink";
  showCollegeFilter?: boolean;
  showUnitFilter?: boolean;
  showFeatureFilter?: boolean;
  emptyText?: string;
  showStudentGuide?: boolean;
};

const colleges = [
  { id: "all", name: "الكل" },
  { id: "new_campus", name: "الحرم الجديد" },
  { id: "old_campus", name: "الحرم القديم" },
  { id: "medical_campus", name: "المجمع الطبي" },
  { id: "academy", name: "الأكاديمية" },
];

const unitTypes = [
  { id: "all", name: "كل الأنواع" },
  { id: "apartment", name: "شقة كاملة" },
  { id: "room", name: "غرفة" },
  { id: "studio", name: "استوديو" },
];

const popularFeatures = [
  { id: "إنترنت", name: "إنترنت فايبر" },
  { id: "تكييف", name: "تكييف سريع" },
  { id: "مواقف", name: "مواقف سيارات" },
  { id: "مصعد", name: "مصعد" },
  { id: "أمن", name: "أمن وحراسة" },
  { id: "هادئة", name: "بيئة هادئة" },
];

function readFavorites() {
  if (typeof window === "undefined") return [];
  try {
    const favs = JSON.parse(localStorage.getItem("fav_listings") || "[]");
    return Array.isArray(favs) ? favs.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function ListingBrowser({
  title,
  description,
  eyebrow,
  propertyType,
  category,
  priceCap = 3000,
  accent = "primary",
  showCollegeFilter = false,
  showUnitFilter = false,
  showFeatureFilter = false,
  emptyText = "لا توجد نتائج تطابق بحثك",
  showStudentGuide = false,
}: ListingBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(priceCap);
  const [selectedCollege, setSelectedCollege] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedUniversity, setSelectedUniversity] = useState("all");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [listingsData, setListingsData] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = category
          ? await getListings(category)
          : await getListings({ propertyType });
        setListingsData(data);
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchListings();
  }, [category, propertyType]);

  useEffect(() => {
    const syncFavorites = () => setFavorites(readFavorites());
    syncFavorites();
    window.addEventListener("fav_listings_changed", syncFavorites);
    window.addEventListener("storage", syncFavorites);
    return () => {
      window.removeEventListener("fav_listings_changed", syncFavorites);
      window.removeEventListener("storage", syncFavorites);
    };
  }, [showFavoritesOnly]);

  const visibleUniversities = useMemo(() => {
    if (selectedCity === "all") return universities;
    return universities.filter((university) => university.cityId === selectedCity);
  }, [selectedCity]);

  const listings = useMemo(() => {
    return listingsData
      .filter((listing) => {
        const cityLabel = cities.find((city) => city.id === listing.city)?.name ?? "";
        const universityLabel =
          universities.find((university) => university.id === listing.university)?.name ?? "";
        const haystack = `${listing.title} ${listing.location} ${listing.description} ${cityLabel} ${universityLabel}`.toLowerCase();
        return haystack.includes(searchQuery.toLowerCase());
      })
      .filter((listing) => listing.price <= maxPrice)
      .filter((listing) => selectedCity === "all" || (listing.city ?? "nablus") === selectedCity)
      .filter(
        (listing) =>
          selectedUniversity === "all" || listing.university === selectedUniversity,
      )
      .filter(
        (listing) =>
          !showCollegeFilter ||
          selectedCollege === "all" ||
          listing.nearbyCollege === selectedCollege,
      )
      .filter(
        (listing) =>
          !showUnitFilter || selectedType === "all" || listing.type === selectedType,
      )
      .filter(
        (listing) =>
          !showFeatureFilter ||
          selectedFeatures.length === 0 ||
          selectedFeatures.every((feature) =>
            (listing.features ?? []).some((item) =>
              item.toLowerCase().includes(feature.toLowerCase()),
            ),
          ),
      )
      .filter((listing) => !showFavoritesOnly || favorites.includes(listing.id));
  }, [
    favorites,
    listingsData,
    maxPrice,
    searchQuery,
    selectedCity,
    selectedCollege,
    selectedFeatures,
    selectedType,
    selectedUniversity,
    showCollegeFilter,
    showFavoritesOnly,
    showFeatureFilter,
    showUnitFilter,
  ]);

  const chipClass = (active: boolean) =>
    `px-5 py-2.5 rounded-xl text-sm font-black transition-all border ${
      active
        ? "bg-primary border-primary text-white shadow-lg shadow-primary/20"
        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-primary/30"
    }`;

  return (
    <div
      className={`min-h-screen bg-background text-foreground ${accent === "pink" ? "theme-pink" : ""}`}
    >
      <Navbar />
      <main className="pt-20 pb-8 px-4 sm:px-5 lg:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-primary font-bold mb-2">
              <Compass size={24} />
              <span className="text-sm font-black">{eyebrow}</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-foreground leading-tight">
              {title}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl text-base mt-2 font-semibold leading-relaxed">
              {description}
            </p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-96 group">
              <Search
                className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors"
                size={24}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="ابحث بالمدينة أو الحي أو الجامعة"
                className="w-full pr-14 pl-6 py-4 md:py-5 rounded-2xl border border-border bg-white dark:bg-card text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:border-primary outline-none transition-all font-bold text-base md:text-lg shadow-sm"
              />
            </div>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`h-16 w-16 flex items-center justify-center rounded-[1.5rem] border transition-all shadow-xl ${isFilterOpen ? "bg-primary border-primary text-white" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-card text-slate-600 dark:text-slate-300"}`}
            >
              <Filter size={28} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-[1.75rem] p-4 md:p-5 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-slate-900 dark:text-foreground font-black">
                      <span>السعر الأقصى</span>
                      <span className="text-primary">{maxPrice} ₪</span>
                    </div>
                    <input
                      type="range"
                      min={Math.min(500, priceCap)}
                      max={priceCap}
                      step={priceCap > 20000 ? 5000 : 50}
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(parseInt(event.target.value, 10))}
                      className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  <div className="space-y-4 text-right">
                    <label className="block text-slate-900 dark:text-foreground font-black">المدينة</label>
                    <div className="flex flex-wrap gap-3 justify-end">
                      <button className={chipClass(selectedCity === "all")} onClick={() => { setSelectedCity("all"); setSelectedUniversity("all"); }}>
                        الكل
                      </button>
                      {cities.map((city) => (
                        <button
                          key={city.id}
                          className={chipClass(selectedCity === city.id)}
                          onClick={() => {
                            setSelectedCity(city.id);
                            setSelectedUniversity("all");
                          }}
                        >
                          {city.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 text-right">
                    <label className="block text-slate-900 dark:text-foreground font-black">الجامعة</label>
                    <div className="flex flex-wrap gap-3 justify-end">
                      <button className={chipClass(selectedUniversity === "all")} onClick={() => setSelectedUniversity("all")}>
                        الكل
                      </button>
                      {visibleUniversities.map((university) => (
                        <button
                          key={university.id}
                          className={chipClass(selectedUniversity === university.id)}
                          onClick={() => setSelectedUniversity(university.id)}
                        >
                          {university.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {showCollegeFilter && (
                    <div className="space-y-4 text-right">
                      <label className="block text-slate-900 dark:text-foreground font-black">القرب من الكلية</label>
                      <div className="flex flex-wrap gap-3 justify-end">
                        {colleges.map((college) => (
                          <button key={college.id} className={chipClass(selectedCollege === college.id)} onClick={() => setSelectedCollege(college.id)}>
                            {college.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {showUnitFilter && (
                    <div className="space-y-4 text-right">
                      <label className="block text-slate-900 dark:text-foreground font-black">نوع الوحدة</label>
                      <div className="flex flex-wrap gap-3 justify-end">
                        {unitTypes.map((unit) => (
                          <button key={unit.id} className={chipClass(selectedType === unit.id)} onClick={() => setSelectedType(unit.id)}>
                            {unit.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {showFeatureFilter && (
                    <div className="space-y-4 text-right md:col-span-2">
                      <label className="block text-slate-900 dark:text-foreground font-black">المميزات والخدمات</label>
                      <div className="flex flex-wrap gap-3 justify-end">
                        {popularFeatures.map((feature) => {
                          const isSelected = selectedFeatures.includes(feature.id);
                          return (
                            <button
                              key={feature.id}
                              onClick={() =>
                                setSelectedFeatures((current) =>
                                  current.includes(feature.id)
                                    ? current.filter((item) => item !== feature.id)
                                    : [...current, feature.id],
                                )
                              }
                              className={`px-4 py-2.5 rounded-xl text-sm font-black transition-all border ${
                                isSelected
                                  ? "bg-primary/10 border-primary text-primary"
                                  : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                              }`}
                            >
                              {feature.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4">
                    <button
                      onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                      className={`flex items-center justify-center gap-3 px-6 py-4 rounded-2xl border font-black text-sm transition-all ${
                        showFavoritesOnly
                          ? "bg-red-500 border-red-500 text-white"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 text-red-500"
                      }`}
                    >
                      <Heart size={18} className={showFavoritesOnly ? "fill-current" : ""} />
                      المفضلة فقط
                    </button>
                    <button
                      onClick={() => {
                        setMaxPrice(priceCap);
                        setSelectedCollege("all");
                        setSelectedType("all");
                        setSelectedCity("all");
                        setSelectedUniversity("all");
                        setSelectedFeatures([]);
                        setShowFavoritesOnly(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center justify-center gap-2 py-4 px-6 text-slate-400 hover:text-primary font-black text-sm"
                    >
                      <X size={18} />
                      تصفير الفلاتر
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full py-16 text-center">
              <div className="w-16 h-16 border-4 border-slate-200 border-t-primary rounded-full animate-spin mb-4 mx-auto"></div>
              <p className="text-xl font-black text-slate-500">جاري تحميل الإعلانات...</p>
            </div>
          ) : (
            listings.map((listing, index) => (
              <motion.div
                key={listing.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))
          )}
          {!isLoading && listings.length === 0 && (
            <div className="col-span-full rounded-[1.75rem] border border-dashed border-border bg-white px-4 py-8 text-center shadow-[0_16px_36px_-28px_rgba(16,32,39,0.4)]">
              <Compass size={48} className="mb-5 mx-auto text-primary" />
              <p className="text-2xl font-black text-slate-900">{emptyText}</p>
              <p className="mt-3 text-sm font-bold text-slate-500">
                جرّب توسيع البحث أو تصفير الفلاتر
              </p>
            </div>
          )}
        </div>
      </main>
      {showStudentGuide ? <StudentHousingGuide /> : null}
    </div>
  );
}
