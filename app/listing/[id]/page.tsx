"use client";

import { use, useState, useEffect } from "react";
import { Listing } from "@/data/mockData";
import { getListingById, getListings, addListingReview, incrementListingViews, incrementListingContacts } from "@/lib/firestore-service";
import { cityName, universityName } from "@/data/locations";
import { listingPropertyType, propertyTypeLabel } from "@/data/propertyTypes";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { isAdminUser } from "@/lib/auth-service";
import {
  Building2,
  MapPin,
  ShieldCheck,
  Phone,
  Camera,
  Wifi,
  Wind,
  MessageSquare,
  Bed,
  Bath,
  Maximize,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getNearbyServices } from "@/lib/firestore-service";
import { NearbyService } from "@/data/mockData";
import SponsoredCard from "@/components/SponsoredCard";
import { notFound } from "next/navigation";
import { motion } from "framer-motion";

import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import ReviewsSection from "@/components/ReviewsSection";
import AddReviewForm from "@/components/AddReviewForm";
import { generateListingSchema } from "@/lib/schema";
import dynamic from "next/dynamic";

const PropertyMap = dynamic(() => import("@/components/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[350px] bg-slate-50 animate-pulse rounded-[2.5rem] flex items-center justify-center text-slate-400 font-bold">
      جاري تحميل خريطة الموقع...
    </div>
  ),
});

export default function ListingDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [listing, setListing] = useState<Listing | null>(null);
  const [similarListings, setSimilarListings] = useState<Listing[]>([]);
  const [nearbyServices, setNearbyServices] = useState<NearbyService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Existing listing data effect (assume lines 70-78) – keep unchanged

  const [isAdmin, setIsAdmin] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    if (!auth) {
      return;
    }

    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (isMounted) {
          setIsAdmin(false);
        }
        return;
      }

      try {
        const userIsAdmin = await isAdminUser(user);
        if (isMounted) {
          setIsAdmin(userIsAdmin);
        }
      } catch (error) {
        console.error("Failed to read admin role:", error);
        if (isMounted) {
          setIsAdmin(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Fetch nearby services for "قريب منك" section
  useEffect(() => {
    async function fetchServices() {
      try {
        const services = await getNearbyServices();
        setNearbyServices(services);
      } catch (e) {
        console.error("Failed to fetch nearby services", e);
      } finally {
        setServicesLoading(false);
      }
    }
    fetchServices();
  }, []);

  useEffect(() => {
    async function loadListing() {
      setIsLoading(true);
      try {
        const data = await getListingById(id);
        setListing(data);
        if (data) {
          const related = await getListings({
            propertyType: listingPropertyType(data.propertyType),
          });
          setSimilarListings(related.filter((item) => item.id !== data.id).slice(0, 3));
          incrementListingViews(id);
        } else {
          setSimilarListings([]);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadListing();
  }, [id]);

  const handleContactClick = () => {
    incrementListingContacts(id);
  };

  const getProximityText = (college?: string) => {
    switch (college) {
      case "new_campus":
        return "5 دقائق مشياً للحرم الجديد 🎓";
      case "old_campus":
        return "3 دقائق بالسيارة للحرم القديم (8 دقائق مشياً) 🎓";
      case "medical_campus":
        return "6 دقائق مشياً لمجمع كليات الطب والصيدلة 🎓";
      case "academy":
        return "4 دقائق مشياً لمبنى الأكاديمية 🎓";
      default:
        return "قريب جداً من كليات جامعة النجاح الوطنية 🎓";
    }
  };

  const handleReviewSubmit = async (newReviewData: {
    userName: string;
    rating: number;
    comment: string;
  }) => {
    if (!listing) return;
    try {
      const addedReview = await addListingReview(listing.id, newReviewData);
      setListing((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          reviews: [...(prev.reviews || []), addedReview],
        };
      });
    } catch (error) {
      console.error("Failed to add review:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20 text-slate-900">
        <Navbar />
        <main className="pt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[50vh]">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6"></div>
          <p className="text-xl font-black text-slate-500">جاري تحميل تفاصيل السكن...</p>
        </main>
      </div>
    );
  }

  if (!listing) return notFound();

  const isStudentesses = listing.category === "studentesses";
  const propertyType = listingPropertyType(listing.propertyType);

  const averageRating = listing.reviews?.length
    ? listing.reviews.reduce((acc, r) => acc + r.rating, 0) /
      listing.reviews.length
    : 0;

  const images = listing.images && listing.images.length > 0
    ? listing.images
    : [listing.image, listing.image, listing.image];

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const listingSchema = generateListingSchema(listing);

  return (
    <div className={`min-h-screen bg-background pb-20 text-slate-900 dark:text-foreground ${isStudentesses ? "theme-pink" : ""}`}>
      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }}
      />
      <Navbar />

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center select-none animate-in fade-in duration-300">
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all cursor-pointer shadow-lg z-50 border border-white/10"
            aria-label="إغلاق المعرض"
          >
            <X size={28} />
          </button>

          <button
            onClick={handlePrevImage}
            className="absolute right-6 w-16 h-16 flex items-center justify-center text-white/85 hover:text-white bg-white/10 hover:bg-white/20 rounded-2xl transition-all z-50 border border-white/10 hover:scale-105 active:scale-95"
            aria-label="الصورة السابقة"
          >
            <ChevronRight size={32} />
          </button>

          <div className="relative w-full max-w-5xl h-[70vh] px-4">
            <Image
              src={images[currentImageIndex]}
              alt={listing.title}
              fill
              className="object-contain rounded-3xl"
              priority
            />
          </div>

          <button
            onClick={handleNextImage}
            className="absolute left-6 w-16 h-16 flex items-center justify-center text-white/85 hover:text-white bg-white/10 hover:bg-white/20 rounded-2xl transition-all z-50 border border-white/10 hover:scale-105 active:scale-95"
            aria-label="الصورة التالية"
          >
            <ChevronLeft size={32} />
          </button>

          {/* Floating Indicator */}
          <div className="absolute bottom-6 bg-black/50 text-white backdrop-blur-md px-6 py-2.5 rounded-full font-black text-sm tracking-widest border border-white/10 z-50">
            {currentImageIndex + 1} / {images.length}
          </div>
        </div>
      )}

      <main className="pt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div
              onClick={() => setIsLightboxOpen(true)}
              className="relative h-[500px] md:h-[600px] rounded-[3rem] overflow-hidden border border-slate-100 dark:border-border group shadow-2xl cursor-pointer"
            >
              <Image
                src={images[currentImageIndex]}
                alt={listing.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-1000"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

              {/* Slider Indicator */}
              <div className="absolute top-8 left-8 bg-black/60 text-white backdrop-blur-md px-4 py-2 rounded-xl font-bold text-xs tracking-wider z-10 border border-white/10">
                {currentImageIndex + 1} / {images.length}
              </div>

              <div className="absolute top-8 right-8 flex gap-2">
                <span
                  className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border border-white/20 ${
                    isStudentesses
                      ? "bg-pink-600/90 text-white"
                      : "bg-primary/90 text-white"
                  }`}
                >
                  {isStudentesses ? "سكن طالبات" : "سكن طلاب"}
                </span>
              </div>

              {/* Slider Next/Prev Arrows */}
              <div className="absolute inset-y-0 left-4 right-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
                <button
                  onClick={handleNextImage}
                  className="w-12 h-12 flex items-center justify-center bg-white/20 hover:bg-white/40 text-white rounded-xl backdrop-blur-md border border-white/10 hover:scale-110 transition-all pointer-events-auto shadow-md"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={handlePrevImage}
                  className="w-12 h-12 flex items-center justify-center bg-white/20 hover:bg-white/40 text-white rounded-xl backdrop-blur-md border border-white/10 hover:scale-110 transition-all pointer-events-auto shadow-md"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="absolute bottom-8 right-8 flex gap-3">
                <button className="bg-white/40 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-slate-900 hover:bg-white/60 transition-all shadow-lg">
                  <Camera size={24} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              {images.map((img, i) => {
                const isActive = i === currentImageIndex;
                return (
                  <div
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`relative h-28 md:h-32 rounded-[2rem] overflow-hidden border transition-all cursor-pointer hover:scale-105 ${
                      isActive
                        ? "border-primary dark:border-primary border-2 opacity-100 shadow-md scale-102"
                        : "border-slate-200 dark:border-border opacity-50 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Details Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            {isAdmin && (
              <div className="bg-slate-900 border border-primary/20 p-6 rounded-[2.5rem] mb-10 text-white flex items-center justify-between shadow-2xl animate-in slide-in-from-bottom duration-500">
                <div className="text-right">
                  <h4 className="text-lg font-black text-primary mb-1">لوحة التحكم السريعة للمسؤول</h4>
                  <p className="text-xs font-bold text-slate-400">بصفتك مديراً للموقع، يمكنك التحكم في هذا العقار.</p>
                </div>
                <div className="flex gap-3">
                  <Link
                    href={`/admin`}
                    className="bg-primary hover:bg-primary-600 text-white text-xs font-black px-5 py-3 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95"
                  >
                    تعديل / حذف العقار في لوحة الإدارة
                  </Link>
                </div>
              </div>
            )}

            <div className="mb-10">
              <div className="flex items-center gap-3 text-primary font-black mb-4">
                <Building2 size={24} />
                <span className="uppercase tracking-[0.3em] text-xs">
                  Premium Listing
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 leading-tight">
                {listing.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-slate-500 bg-white dark:bg-slate-900/50 self-start px-4 py-2 rounded-xl border border-slate-200 dark:border-border shadow-sm">
                  <MapPin size={20} className="text-primary" />
                  <span className="font-bold text-sm">{listing.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 bg-white dark:bg-slate-900/50 self-start px-4 py-2 rounded-xl border border-slate-200 dark:border-border shadow-sm">
                  <span className="font-bold text-sm">{propertyTypeLabel(propertyType)}</span>
                </div>
                {cityName(listing.city) && (
                  <div className="flex items-center gap-2 text-slate-500 bg-white dark:bg-slate-900/50 self-start px-4 py-2 rounded-xl border border-slate-200 dark:border-border shadow-sm">
                    <span className="font-bold text-sm">{cityName(listing.city)}</span>
                  </div>
                )}
                {universityName(listing.university) && (
                  <div className="flex items-center gap-2 text-slate-500 bg-white dark:bg-slate-900/50 self-start px-4 py-2 rounded-xl border border-slate-200 dark:border-border shadow-sm">
                    <span className="font-bold text-sm">{universityName(listing.university)}</span>
                  </div>
                )}
                {propertyType === "student_housing" && listing.nearbyCollege && (
                  <div className="flex items-center gap-2 text-slate-500 bg-white dark:bg-slate-900/50 self-start px-4 py-2 rounded-xl border border-slate-200 dark:border-border shadow-sm">
                    <span className="font-bold text-sm">{getProximityText(listing.nearbyCollege)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-10">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 relative overflow-hidden group shadow-sm">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl rounded-full"></div>
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">
                  {propertyType === "property_sale" ? "سعر البيع" : "السعر الشهري"}
                </p>
                <p className="text-4xl font-black text-slate-900">
                  {listing.price}{" "}
                  <span className="text-sm font-bold text-primary">₪</span>
                </p>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 relative overflow-hidden group shadow-sm">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl rounded-full"></div>
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">
                  الحالة الآن
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                  <p className="text-xl font-black text-emerald-600">
                    متاح وبانتظارك
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-12">
              <h3 className="text-xl font-black mb-6 text-slate-900 flex items-center gap-3">
                <div className="w-8 h-1 bg-primary rounded-full"></div>
                تفاصيل السكن
              </h3>
              <p className="text-slate-600 leading-loose text-lg font-bold">
                {listing.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-12">
              {[
                {
                  icon: Bed,
                  label: "غرف النوم",
                  value: listing.beds || "غير محدد",
                },
                {
                  icon: Bath,
                  label: "الحمامات",
                  value: listing.bathrooms || "غير محدد",
                },
                {
                  icon: Maximize,
                  label: "المساحة",
                  value: listing.sqft ? `${listing.sqft}م²` : "غير محدد",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center p-6 bg-white rounded-3xl border border-slate-200 hover:border-primary/30 transition-colors shadow-sm"
                >
                  <item.icon size={24} className="text-primary mb-3" />
                  <span className="text-slate-900 font-black text-lg">
                    {item.value}
                  </span>
                  <span className="text-slate-400 text-[10px] font-bold uppercase">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mb-12">
              <h3 className="text-xl font-black mb-8 text-slate-900 flex items-center gap-3">
                <div className="w-8 h-1 bg-primary rounded-full"></div>
                المميزات والخدمات
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {listing.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-200 text-slate-600 group hover:border-primary/30 transition-all shadow-sm"
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      {feature.includes("إنترنت") ? (
                        <Wifi size={24} />
                      ) : feature.includes("تكييف") ? (
                        <Wind size={24} />
                      ) : (
                        <ShieldCheck size={24} />
                      )}
                    </div>
                    <span className="font-black text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Section */}
            {listing.lat && listing.lng && (
              <div className="mb-12">
                <h3 className="text-xl font-black mb-8 text-slate-900 flex items-center gap-3">
                  <div className="w-8 h-1 bg-primary rounded-full"></div>
                  الموقع على الخريطة
                </h3>
                <div className="h-[400px]">
                  <PropertyMap
                    lat={listing.lat}
                    lng={listing.lng}
                    title={listing.title}
                  />
                </div>
              </div>
            )}

            {/* Owner Section */}
            <div className="bg-premium-gradient p-8 md:p-10 rounded-[2rem] shadow-[0_24px_50px_-24px_rgba(20,102,124,0.55)] text-white relative overflow-hidden mb-12">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
              <div className="flex items-center gap-6 mb-10 relative z-10">
                <div className="w-24 h-24 rounded-[2rem] bg-slate-100 overflow-hidden ring-4 ring-white/20 shadow-inner">
                  <Image
                    src={`https://ui-avatars.com/api/?name=${listing.ownerName}&background=000&color=fff&size=128`}
                    alt={listing.ownerName}
                    width={96}
                    height={96}
                  />
                </div>
                <div>
                  <h4 className="text-3xl font-black">{listing.ownerName}</h4>
                  <p className="text-white/80 font-bold flex items-center gap-2">
                    <ShieldCheck size={16} />
                    صاحب عقار موثق في نابلس
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 relative z-10">
                <a
                  href={`tel:${listing.ownerPhone}`}
                  onClick={handleContactClick}
                  className="w-full flex items-center justify-center gap-4 py-5 bg-white text-primary rounded-[1.5rem] font-black text-xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20"
                >
                  <Phone size={28} />
                  اتصل الآن
                </a>
                <a
                  href={`https://wa.me/${listing.ownerPhone.replace(/^0/, "970")}?text=${encodeURIComponent(
                    `مرحباً، أنا مهتم بسكن "${listing.title}" المعلن عنه في منصة سكنو. هل هو متاح حالياً؟`
                  )}`}
                  onClick={handleContactClick}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-4 py-5 bg-white/10 border border-white/20 text-white rounded-[1.5rem] font-black text-xl hover:bg-white/20 transition-all"
                >
                  <MessageSquare size={28} />
                  واتساب
                </a>
              </div>
            </div>

            {/* Reviews Section */}
            <div className="mt-12 space-y-8">
              <ReviewsSection
                reviews={listing.reviews || []}
                averageRating={averageRating}
              />
              <AddReviewForm listingId={listing.id} onSubmit={handleReviewSubmit} />
            </div>
          </motion.div>
        </div>

        {/* Similar Listings */}
        {similarListings.length > 0 && (
          <div className="mt-32">
            <div className="flex justify-between items-end mb-16 px-4">
              <div className="text-right">
                <h2 className="text-4xl font-black text-slate-900 mb-4">
                  سكنات <span className="text-gradient">مشابهة</span>
                </h2>
                <p className="text-slate-500 font-bold">
                  قد يعجبك أيضاً هذه الخيارات في نفس القسم
                </p>
              </div>
              <Link
                href={isStudentesses ? "/studentesses" : "/students"}
                className="text-primary font-black hover:underline underline-offset-8"
              >
                عرض سجل القسم
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {similarListings.map((simListing) => (
                <ListingCard key={simListing.id} listing={simListing} />
              ))}
            </div>
          </div>
        )}
      <section className="mt-32">
  <div className="flex justify-between items-end mb-16 px-4">
    <h2 className="text-4xl font-black text-slate-900 mb-4">قريب منك</h2>
  </div>
  {servicesLoading ? (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-slate-400 dark:text-slate-500 font-bold">جاري تحميل الخدمات القريبة...</p>
    </div>
  ) : (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {nearbyServices.map((service) => (
        <SponsoredCard key={service.id} service={service} variant="compact" />
      ))}
    </div>
  )}
</section>
</main>

      {/* Sticky Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-slate-200/80 px-6 py-4 flex items-center justify-between gap-4 md:hidden shadow-[0_-10px_25px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col text-right">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">السعر الشهري</span>
          <span className="text-xl font-black text-slate-900">
            {listing.price} <span className="text-xs text-primary font-bold">₪</span>
          </span>
        </div>
        <div className="flex gap-2">
          <a
            href={`tel:${listing.ownerPhone}`}
            onClick={handleContactClick}
            className="px-4 py-3 bg-primary text-white rounded-xl font-black text-sm flex items-center gap-2 active:scale-95 transition-all shadow-md shadow-primary/20"
          >
            <Phone size={16} />
            اتصل
          </a>
          <a
            href={`https://wa.me/${listing.ownerPhone.replace(/^0/, "970")}?text=${encodeURIComponent(
              `مرحباً، أنا مهتم بسكن "${listing.title}" المعلن عنه في منصة سكنو. هل هو متاح حالياً؟`
            )}`}
            onClick={handleContactClick}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 bg-emerald-600 text-white rounded-xl font-black text-sm flex items-center gap-2 active:scale-95 transition-all shadow-md shadow-emerald-600/20"
          >
            <MessageSquare size={16} />
            واتساب
          </a>
        </div>
      </div>
    </div>
  );
}
