"use client";

import { useState, useMemo, useEffect } from "react";
import type {
  Listing,
  Ad,
  NearbyService,
  BusinessRequest,
  NearbyServiceCategory,
} from "@/data/mockData";
import {
  getPendingListings,
  getListings,
  getAllAds,
  getAllNearbyServices,
  getBusinessRequests,
} from "@/lib/firestore-service";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { isAdminUser } from "@/lib/auth-service";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminPendingListings from "@/components/admin/AdminPendingListings";
import AdminListingsPanel from "@/components/admin/AdminListingsPanel";
import AdminAddListingModal from "@/components/admin/AdminAddListingModal";
import AdminAdsPanel from "@/components/admin/AdminAdsPanel";
import AdminAddAdModal from "@/components/admin/AdminAddAdModal";
import AdminNearbyServicesPanel from "@/components/admin/AdminNearbyServicesPanel";
import AdminNearbyServiceModals from "@/components/admin/AdminNearbyServiceModals";
import AdminBusinessRequests from "@/components/admin/AdminBusinessRequests";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [listings, setListings] = useState<Listing[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [nearbyServices, setNearbyServices] = useState<NearbyService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddAdModalOpen, setIsAddAdModalOpen] = useState(false);
  const [isAddNearbyModalOpen, setIsAddNearbyModalOpen] = useState(false);
  const [isEditNearbyModalOpen, setIsEditNearbyModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<NearbyService | null>(null);

  const [adTitle, setAdTitle] = useState("");
  const [adImageUrl, setAdImageUrl] = useState("");
  const [adLinkUrl, setAdLinkUrl] = useState("");
  const [isAdSubmitting, setIsAdSubmitting] = useState(false);

  const [nsName, setNsName] = useState("");
  const [nsCategory, setNsCategory] = useState<NearbyServiceCategory>("restaurant");
  const [nsImage, setNsImage] = useState("");
  const [nsDescription, setNsDescription] = useState("");
  const [nsPhone, setNsPhone] = useState("");
  const [nsWhatsapp, setNsWhatsapp] = useState("");
  const [nsAddress, setNsAddress] = useState("");
  const [nsDiscount, setNsDiscount] = useState("");
  const [isNsSubmitting, setIsNsSubmitting] = useState(false);

  const [businessRequests, setBusinessRequests] = useState<BusinessRequest[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter(
      (l) =>
        l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.ownerName.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [listings, searchQuery]);

  const pendingListings = useMemo(
    () => filteredListings.filter((l) => l.isPending),
    [filteredListings],
  );
  const approvedListings = useMemo(
    () => filteredListings.filter((l) => !l.isPending),
    [filteredListings],
  );

  const handleLogout = () => {
    localStorage.removeItem("local_admin");
    localStorage.removeItem("local_owner");
    if (auth) {
      void signOut(auth);
    }
    window.location.href = "/";
  };

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      setIsLoading(true);

      try {
        console.log("Fetching listings...");
        const approved = await getListings();
        console.log("Approved listings fetched:", approved.length);
        const pending = await getPendingListings();
        console.log("Pending listings fetched:", pending.length);
        const adsList = await getAllAds();
        console.log("Ads fetched:", adsList.length);
        const nearbyList = await getAllNearbyServices();
        console.log("Nearby services fetched:", nearbyList.length);
        const bizRequests = await getBusinessRequests();
        console.log("Business requests fetched:", bizRequests.length);

        if (isMounted) {
          setListings([...approved, ...pending]);
          setAds(adsList);
          setNearbyServices(nearbyList);
          setBusinessRequests(bizRequests);
        }
      } catch {
        alert(
          "فشل تحميل البيانات. تأكد من اتصال الإنترنت أو إعدادات الفاير بيس (index missing).",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (!auth) {
      window.location.href = "/owner/login";
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        window.location.href = "/owner/login";
        return;
      }

      try {
        const canAccessAdmin = await isAdminUser(user);
        if (!canAccessAdmin) {
          window.location.href = "/owner/dashboard";
          return;
        }

        await loadDashboardData();
      } catch (error) {
        console.error("Failed to verify admin role:", error);
        window.location.href = "/owner/login";
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [activeTab]);

  const resetNsForm = () => {
    setNsName("");
    setNsCategory("restaurant");
    setNsImage("");
    setNsDescription("");
    setNsPhone("");
    setNsWhatsapp("");
    setNsAddress("");
    setNsDiscount("");
  };

  const openEditNearbyModal = (service: NearbyService) => {
    setEditingService(service);
    setNsName(service.name);
    setNsCategory(service.category);
    setNsImage(service.image);
    setNsDescription(service.description);
    setNsPhone(service.phone || "");
    setNsWhatsapp(service.whatsapp || "");
    setNsAddress(service.address);
    setNsDiscount(service.discount || "");
    setIsEditNearbyModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-slate-900 font-almarai">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6"></div>
        <p className="text-xl font-black text-slate-500">جاري تحميل لوحة التحكم...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-slate-900 flex overflow-hidden font-almarai">
      <AdminAddListingModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <AdminSidebar
        activeTab={activeTab}
        isOpen={isSidebarOpen}
        pendingCount={listings.filter((l) => l.isPending).length}
        businessPendingCount={
          businessRequests.filter((r) => r.status === "pending").length
        }
        onTabChange={setActiveTab}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-y-auto bg-slate-50/50">
        <AdminHeader
          searchQuery={searchQuery}
          listings={listings}
          onSearchChange={setSearchQuery}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <div className="p-10 max-w-7xl mx-auto">
          {activeTab === "overview" && (
            <AdminOverview
              listings={listings}
              businessRequests={businessRequests}
            />
          )}

          {activeTab === "pending" && (
            <AdminPendingListings
              listings={pendingListings}
              setListings={setListings}
            />
          )}

          {activeTab === "listings" && (
            <AdminListingsPanel
              listings={approvedListings}
              setListings={setListings}
              onAdd={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === "ads" && (
            <AdminAdsPanel
              ads={ads}
              setAds={setAds}
              onAdd={() => setIsAddAdModalOpen(true)}
            />
          )}

          {activeTab === "nearby" && (
            <AdminNearbyServicesPanel
              services={nearbyServices}
              setServices={setNearbyServices}
              onAdd={() => {
                resetNsForm();
                setIsAddNearbyModalOpen(true);
              }}
              onEdit={openEditNearbyModal}
            />
          )}

          {activeTab === "business" && (
            <AdminBusinessRequests
              requests={businessRequests}
              setRequests={setBusinessRequests}
              setNearbyServices={setNearbyServices}
            />
          )}
        </div>
      </main>

      <AdminAddAdModal
        isOpen={isAddAdModalOpen}
        onClose={() => setIsAddAdModalOpen(false)}
        adTitle={adTitle}
        adImageUrl={adImageUrl}
        adLinkUrl={adLinkUrl}
        isAdSubmitting={isAdSubmitting}
        setAdTitle={setAdTitle}
        setAdImageUrl={setAdImageUrl}
        setAdLinkUrl={setAdLinkUrl}
        setIsAdSubmitting={setIsAdSubmitting}
        setAds={setAds}
      />

      <AdminNearbyServiceModals
        isAddOpen={isAddNearbyModalOpen}
        isEditOpen={isEditNearbyModalOpen}
        isSubmitting={isNsSubmitting}
        editingService={editingService}
        nsName={nsName}
        nsCategory={nsCategory}
        nsImage={nsImage}
        nsDescription={nsDescription}
        nsPhone={nsPhone}
        nsWhatsapp={nsWhatsapp}
        nsAddress={nsAddress}
        nsDiscount={nsDiscount}
        setNsName={setNsName}
        setNsCategory={setNsCategory}
        setNsImage={setNsImage}
        setNsDescription={setNsDescription}
        setNsPhone={setNsPhone}
        setNsWhatsapp={setNsWhatsapp}
        setNsAddress={setNsAddress}
        setNsDiscount={setNsDiscount}
        setIsAddOpen={setIsAddNearbyModalOpen}
        setIsEditOpen={setIsEditNearbyModalOpen}
        setEditingService={setEditingService}
        setIsSubmitting={setIsNsSubmitting}
        setServices={setNearbyServices}
        resetForm={resetNsForm}
      />
    </div>
  );
}
