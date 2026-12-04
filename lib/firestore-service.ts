import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  orderBy,
  increment,
  type DocumentData,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";
import { Listing, mockRoommatePosts, RoommatePost, Review, Ad, mockAds, NearbyService, mockNearbyServices, BusinessRequest, type PropertyType } from "@/data/mockData";
import { listingPropertyType } from "@/data/propertyTypes";


export const COLLECTION_NAME = "listings";
export const ROOMMATE_COLLECTION_NAME = "roommates";
export const EVALUATIONS_COLLECTION = "evaluations";

export type ListingFilters = {
  category?: "students" | "studentesses";
  propertyType?: PropertyType;
};

function asListing(id: string, data: DocumentData): Listing {
  const raw = data as Partial<Listing>;
  return {
    id,
    title: raw.title ?? "",
    description: raw.description ?? "",
    price: Number(raw.price ?? 0),
    location: raw.location ?? "",
    category: raw.category,
    image: raw.image ?? "",
    images: raw.images,
    features: Array.isArray(raw.features) ? raw.features : [],
    type: raw.type ?? "apartment",
    propertyType: listingPropertyType(raw.propertyType),
    city: raw.city,
    university: raw.university,
    status: raw.status ?? "available",
    isPending: Boolean(raw.isPending),
    ownerName: raw.ownerName ?? "",
    ownerPhone: raw.ownerPhone ?? "",
    ownerUid: raw.ownerUid,
    ownerEmail: raw.ownerEmail,
    beds: raw.beds,
    bathrooms: raw.bathrooms,
    bedrooms: raw.bedrooms,
    furnished: raw.furnished,
    floor: raw.floor,
    saleKind: raw.saleKind,
    negotiable: raw.negotiable,
    sqft: raw.sqft,
    nearbyCollege: raw.nearbyCollege,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    lat: raw.lat ?? null,
    lng: raw.lng ?? null,
    viewsCount: Number(raw.viewsCount ?? 0),
    contactsCount: Number(raw.contactsCount ?? 0),
  };
}

function toReview(id: string, data: DocumentData): Review {
  return {
    id,
    userName: String(data.userName ?? ""),
    rating: Number(data.rating ?? 0),
    comment: String(data.comment ?? ""),
    date: String(data.date ?? ""),
  };
}

async function attachEvaluations(listings: Listing[]): Promise<Listing[]> {
  if (!db || listings.length === 0) {
    return listings.map((listing) => ({ ...listing, reviews: listing.reviews ?? [] }));
  }

  try {
    const snapshot = await getDocs(collection(db, EVALUATIONS_COLLECTION));
    const grouped = new Map<string, Review[]>();
    snapshot.forEach((item) => {
      const listingId = String(item.data().listingId ?? "");
      const current = grouped.get(listingId) ?? [];
      current.push(toReview(item.id, item.data()));
      grouped.set(listingId, current);
    });

    return listings.map((listing) => {
      const stored = grouped.get(listing.id) ?? [];
      const seen = new Set(stored.map((review) => review.id));
      const embedded = (listing.reviews ?? []).filter((review) => !seen.has(review.id));
      return { ...listing, reviews: [...stored, ...embedded] };
    });
  } catch (error) {
    console.error("Error fetching evaluations:", error);
    return listings;
  }
}

function matchesFilters(listing: Listing, filters: ListingFilters) {
  if (
    filters.propertyType &&
    listingPropertyType(listing.propertyType) !== filters.propertyType
  ) {
    return false;
  }
  if (filters.category && listing.category !== filters.category) {
    return false;
  }
  return true;
}

function resolveFilters(
  categoryOrFilters?: "students" | "studentesses" | ListingFilters,
): ListingFilters {
  if (typeof categoryOrFilters === "string") {
    return { category: categoryOrFilters, propertyType: "student_housing" };
  }
  return categoryOrFilters ?? {};
}

// Get all approved listings. Empty Firestore returns an empty list.
export async function getListings(
  categoryOrFilters?: "students" | "studentesses" | ListingFilters,
): Promise<Listing[]> {
  const filters = resolveFilters(categoryOrFilters);
  if (!db) return [];

  try {
    let listingsQuery = query(
      collection(db, COLLECTION_NAME),
      where("isPending", "==", false),
    );

    if (filters.category) {
      listingsQuery = query(listingsQuery, where("category", "==", filters.category));
    }

    const querySnapshot = await getDocs(listingsQuery);
    const listings = querySnapshot.docs
      .map((item) => asListing(item.id, item.data()))
      .filter((listing) => matchesFilters(listing, filters));

    return attachEvaluations(listings);
  } catch (error) {
    console.error("Error fetching listings from Firestore:", error);
    return [];
  }
}

export async function getOwnerListings(
  ownerUid: string,
  ownerEmail?: string | null,
): Promise<Listing[]> {
  if (!db) return [];

  try {
    const ownerListings = new Map<string, Listing>();
    const ownerUidSnapshot = await getDocs(
      query(collection(db, COLLECTION_NAME), where("ownerUid", "==", ownerUid)),
    );

    ownerUidSnapshot.docs.forEach((listingDoc) => {
      ownerListings.set(listingDoc.id, asListing(listingDoc.id, listingDoc.data()));
    });

    if (ownerEmail) {
      const ownerEmailSnapshot = await getDocs(
        query(
          collection(db, COLLECTION_NAME),
          where("ownerEmail", "==", ownerEmail),
        ),
      );

      ownerEmailSnapshot.docs.forEach((listingDoc) => {
        ownerListings.set(
          listingDoc.id,
          asListing(listingDoc.id, listingDoc.data()),
        );
      });
    }

    return attachEvaluations([...ownerListings.values()]);
  } catch (error) {
    console.error("Error fetching owner listings from Firestore:", error);
    return [];
  }
}

// Get all pending listings (for admin)
export async function getPendingListings(): Promise<Listing[]> {
  if (!db) return [];

  try {
    const pendingQuery = query(
      collection(db, COLLECTION_NAME),
      where("isPending", "==", true),
    );
    const querySnapshot = await getDocs(pendingQuery);
    return querySnapshot.docs.map((item) => asListing(item.id, item.data()));
  } catch (error) {
    console.error("Error fetching pending listings:", error);
    return [];
  }
}

// Get single listing by ID
export async function getListingById(id: string): Promise<Listing | null> {
  if (!db) return null;

  try {
    const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
    if (!docSnap.exists()) {
      return null;
    }
    const [listing] = await attachEvaluations([asListing(docSnap.id, docSnap.data())]);
    return listing ?? null;
  } catch (error) {
    console.error("Error fetching listing from Firestore:", error);
    return null;
  }
}

// Add a review to the evaluations collection
export async function addListingReview(
  listingId: string,
  review: Omit<Review, "id" | "date">,
): Promise<Review> {
  if (!db) {
    throw new Error("Firebase not initialized");
  }

  const date = new Date().toISOString().split("T")[0];
  const docRef = await addDoc(collection(db, EVALUATIONS_COLLECTION), {
    listingId,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    date,
    createdAt: Timestamp.now(),
  });

  return {
    id: docRef.id,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    date,
  };
}

// Get all roommate posts
export async function getRoommatePosts(): Promise<RoommatePost[]> {
  const getMockRoommates = () => mockRoommatePosts;

  if (typeof window !== "undefined") {
    // Check if we have local posts stored
    const local = localStorage.getItem("local_roommates");
    const localPosts = local ? JSON.parse(local) : [];
    
    if (!db) {
      return [...localPosts, ...mockRoommatePosts];
    }

    try {
      const q = query(collection(db, ROOMMATE_COLLECTION_NAME), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const dbPosts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as RoommatePost[];

      // Merge db posts and local posts
      return [...localPosts, ...dbPosts];
    } catch (error) {
      console.error("Error fetching roommate posts from Firestore, using local storage:", error);
      return [...localPosts, ...mockRoommatePosts];
    }
  }

  return getMockRoommates();
}

// Add a roommate post
export async function addRoommatePost(post: Omit<RoommatePost, "id" | "date">): Promise<string> {
  const newPost = {
    ...post,
    date: new Date().toISOString().split("T")[0],
    createdAt: Timestamp.now(),
  };

  // Always save to localStorage so the current user sees their post instantly
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_roommates");
    const current = local ? JSON.parse(local) : [];
    const postWithId = { ...newPost, id: `local_${Date.now()}` };
    localStorage.setItem("local_roommates", JSON.stringify([postWithId, ...current]));
  }

  if (!db) {
    return `local_${Date.now()}`;
  }

  try {
    const docRef = await addDoc(collection(db, ROOMMATE_COLLECTION_NAME), newPost);
    return docRef.id;
  } catch (error) {
    console.error("Error adding roommate post to Firestore:", error);
    // Silent return since we already stored it in localStorage for preview
    return `local_${Date.now()}`;
  }
}

// Add a new listing
export async function addListing(
  listing: Omit<Listing, "id" | "image"> & { image: string; images: string[] },
): Promise<string> {
  if (!db) throw new Error("Firebase not initialized");

  try {
    console.log(
      "Adding listing to Firestore:",
      JSON.stringify(listing, null, 2),
    );
    const payload = Object.fromEntries(
      Object.entries({
        ...listing,
        propertyType: listingPropertyType(listing.propertyType),
        features: listing.features ?? [],
        viewsCount: 0,
        contactsCount: 0,
        createdAt: Timestamp.now(),
        isPending: true,
      }).filter(([, value]) => value !== undefined),
    );
    const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);
    console.log("Listing added with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding listing:", error);
    throw error;
  }
}

// Approve a listing
export async function approveListing(id: string): Promise<void> {
  if (!db) throw new Error("Firebase not initialized");

  const listingRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(listingRef, {
    isPending: false,
    updatedAt: Timestamp.now(),
  });
}

// Reject/Delete a listing
export async function rejectListing(id: string): Promise<void> {
  if (!db) throw new Error("Firebase not initialized");

  const listingRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(listingRef);
}

// Upload multiple images
export async function uploadImages(files: File[]): Promise<string[]> {
  if (!storage) {
    console.error("Storage not initialized when calling uploadImages");
    throw new Error("Firebase Storage not initialized");
  }
  const validStorage = storage;
  console.log(`Starting upload for ${files.length} files...`);

  try {
    const uploadPromises = files.map(async (file) => {
      console.log(`Uploading file: ${file.name}`);
      const filename = `listings/${Date.now()}_${Math.random().toString(36).substring(7)}_${file.name}`;
      const storageRef = ref(validStorage, filename);
      const snapshot = await uploadBytes(storageRef, file);
      console.log(`File uploaded: ${file.name}, getting URL...`);
      return getDownloadURL(snapshot.ref);
    });

    const urls = await Promise.all(uploadPromises);
    console.log("All files uploaded. URLs:", urls);
    return urls;
  } catch (error) {
    console.error("Error uploading images:", error);
    throw error;
  }
}

// Upload an image file to Firebase Storage
export async function uploadImage(file: File): Promise<string> {
  if (!storage) throw new Error("Firebase Storage not initialized");

  try {
    const filename = `listings/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, filename);

    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
}

export const ADS_COLLECTION_NAME = "ads";

// Get active ads
export async function getAds(): Promise<Ad[]> {
  const getMock = () => {
    if (typeof window !== "undefined") {
      const local = localStorage.getItem("local_ads");
      if (local) {
        return JSON.parse(local).filter((ad: Ad) => ad.isActive);
      }
    }
    return mockAds.filter((ad) => ad.isActive);
  };

  if (!db) return getMock();

  try {
    const q = query(collection(db, ADS_COLLECTION_NAME), where("isActive", "==", true));
    const querySnapshot = await getDocs(q);
    const dbAds = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Ad[];

    if (dbAds.length > 0) return dbAds;
    return getMock();
  } catch (error) {
    console.error("Error fetching active ads, using fallback:", error);
    return getMock();
  }
}

// Get all ads (for admin panel)
export async function getAllAds(): Promise<Ad[]> {
  const getMock = () => {
    if (typeof window !== "undefined") {
      const local = localStorage.getItem("local_ads");
      if (local) {
        return JSON.parse(local);
      }
      localStorage.setItem("local_ads", JSON.stringify(mockAds));
    }
    return mockAds;
  };

  if (!db) return getMock();

  try {
    const querySnapshot = await getDocs(collection(db, ADS_COLLECTION_NAME));
    const dbAds = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Ad[];

    if (dbAds.length > 0) return dbAds;
    return getMock();
  } catch (error) {
    console.error("Error fetching all ads, using fallback:", error);
    return getMock();
  }
}

// Add a new ad
export async function addAd(ad: Omit<Ad, "id">): Promise<string> {
  const newId = `ad_${Date.now()}`;
  const newAd = { ...ad, id: newId };

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_ads");
    const current = local ? JSON.parse(local) : [...mockAds];
    localStorage.setItem("local_ads", JSON.stringify([newAd, ...current]));
  }

  if (!db) return newId;

  try {
    const docRef = await addDoc(collection(db, ADS_COLLECTION_NAME), {
      ...ad,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding ad to Firestore:", error);
    return newId;
  }
}

// Update ad status/details
export async function updateAd(id: string, updates: Partial<Ad>): Promise<void> {
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_ads");
    const current = local ? JSON.parse(local) : [...mockAds];
    const updated = current.map((ad: Ad) => (ad.id === id ? { ...ad, ...updates } : ad));
    localStorage.setItem("local_ads", JSON.stringify(updated));
  }

  if (!db) return;

  try {
    const adRef = doc(db, ADS_COLLECTION_NAME, id);
    const snap = await getDoc(adRef);
    if (snap.exists()) {
      await updateDoc(adRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error("Error updating ad in Firestore:", error);
  }
}

// Delete an ad
export async function deleteAd(id: string): Promise<void> {
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_ads");
    const current = local ? JSON.parse(local) : [...mockAds];
    const updated = current.filter((ad: Ad) => ad.id !== id);
    localStorage.setItem("local_ads", JSON.stringify(updated));
  }

  if (!db) return;

  try {
    const adRef = doc(db, ADS_COLLECTION_NAME, id);
    const snap = await getDoc(adRef);
    if (snap.exists()) {
      await deleteDoc(adRef);
    }
  } catch (error) {
    console.error("Error deleting ad from Firestore:", error);
  }
}

export const NEARBY_SERVICES_COLLECTION_NAME = "nearby_services";

// Get active nearby services
export async function getNearbyServices(): Promise<NearbyService[]> {
  const getMock = () => {
    if (typeof window !== "undefined") {
      const local = localStorage.getItem("local_nearby_services");
      if (local) {
        return JSON.parse(local).filter((ns: NearbyService) => ns.isActive);
      }
    }
    return mockNearbyServices.filter((ns) => ns.isActive);
  };

  if (!db) return getMock();

  try {
    const q = query(collection(db, NEARBY_SERVICES_COLLECTION_NAME), where("isActive", "==", true));
    const querySnapshot = await getDocs(q);
    const dbNs = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as NearbyService[];

    if (dbNs.length > 0) return dbNs;
    return getMock();
  } catch (error) {
    console.error("Error fetching active nearby services, using fallback:", error);
    return getMock();
  }
}

// Get all nearby services (for admin panel)
export async function getAllNearbyServices(): Promise<NearbyService[]> {
  const getMock = () => {
    if (typeof window !== "undefined") {
      const local = localStorage.getItem("local_nearby_services");
      if (local) {
        return JSON.parse(local);
      }
      localStorage.setItem("local_nearby_services", JSON.stringify(mockNearbyServices));
    }
    return mockNearbyServices;
  };

  if (!db) return getMock();

  try {
    const querySnapshot = await getDocs(collection(db, NEARBY_SERVICES_COLLECTION_NAME));
    const dbNs = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as NearbyService[];

    if (dbNs.length > 0) return dbNs;
    return getMock();
  } catch (error) {
    console.error("Error fetching all nearby services, using fallback:", error);
    return getMock();
  }
}

// Add a new nearby service
export async function addNearbyService(service: Omit<NearbyService, "id">): Promise<string> {
  const newId = `ns_${Date.now()}`;
  const newNs = { ...service, id: newId };

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_nearby_services");
    const current = local ? JSON.parse(local) : [...mockNearbyServices];
    localStorage.setItem("local_nearby_services", JSON.stringify([newNs, ...current]));
  }

  if (!db) return newId;

  try {
    const docRef = await addDoc(collection(db, NEARBY_SERVICES_COLLECTION_NAME), {
      ...service,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding nearby service to Firestore:", error);
    return newId;
  }
}

// Update nearby service details/status
export async function updateNearbyService(id: string, updates: Partial<NearbyService>): Promise<void> {
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_nearby_services");
    const current = local ? JSON.parse(local) : [...mockNearbyServices];
    const updated = current.map((ns: NearbyService) => (ns.id === id ? { ...ns, ...updates } : ns));
    localStorage.setItem("local_nearby_services", JSON.stringify(updated));
  }

  if (!db) return;

  try {
    const nsRef = doc(db, NEARBY_SERVICES_COLLECTION_NAME, id);
    const snap = await getDoc(nsRef);
    if (snap.exists()) {
      await updateDoc(nsRef, {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error("Error updating nearby service in Firestore:", error);
  }
}

// Delete a nearby service
export async function deleteNearbyService(id: string): Promise<void> {
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_nearby_services");
    const current = local ? JSON.parse(local) : [...mockNearbyServices];
    const updated = current.filter((ns: NearbyService) => ns.id !== id);
    localStorage.setItem("local_nearby_services", JSON.stringify(updated));
  }

  if (!db) return;

  try {
    const nsRef = doc(db, NEARBY_SERVICES_COLLECTION_NAME, id);
    const snap = await getDoc(nsRef);
    if (snap.exists()) {
      await deleteDoc(nsRef);
    }
  } catch (error) {
    console.error("Error deleting nearby service from Firestore:", error);
  }
}

// Increment listing views on the listing document
export async function incrementListingViews(id: string): Promise<void> {
  if (!db) return;

  try {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      viewsCount: increment(1),
    });
  } catch (error) {
    console.error("Error incrementing views in Firestore:", error);
  }
}

// Increment listing contacts on the listing document
export async function incrementListingContacts(id: string): Promise<void> {
  if (!db) return;

  try {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      contactsCount: increment(1),
    });
  } catch (error) {
    console.error("Error incrementing contacts in Firestore:", error);
  }
}

export const BUSINESS_REQUESTS_COLLECTION = "business_requests";

// Submit a new business sponsorship request
export async function addBusinessRequest(request: Omit<BusinessRequest, "id" | "status" | "createdAt">): Promise<string> {
  const newId = `br_${Date.now()}`;
  const fullRequest: BusinessRequest = {
    ...request,
    id: newId,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  // Always save locally for instant feedback
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_business_requests");
    const current = local ? JSON.parse(local) : [];
    localStorage.setItem("local_business_requests", JSON.stringify([fullRequest, ...current]));
  }

  if (!db) return newId;

  try {
    const docRef = await addDoc(collection(db, BUSINESS_REQUESTS_COLLECTION), {
      ...request,
      status: "pending",
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding business request to Firestore:", error);
    return newId;
  }
}

// Get all business requests (for admin)
export async function getBusinessRequests(): Promise<BusinessRequest[]> {
  const getMock = () => {
    if (typeof window !== "undefined") {
      const local = localStorage.getItem("local_business_requests");
      if (local) return JSON.parse(local) as BusinessRequest[];
    }
    return [] as BusinessRequest[];
  };

  if (!db) return getMock();

  try {
    const q = query(collection(db, BUSINESS_REQUESTS_COLLECTION), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const results = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as BusinessRequest[];
    if (results.length > 0) return results;
    return getMock();
  } catch (error) {
    console.error("Error fetching business requests:", error);
    return getMock();
  }
}

// Update business request status
export async function updateBusinessRequestStatus(id: string, status: "approved" | "rejected"): Promise<void> {
  if (typeof window !== "undefined") {
    const local = localStorage.getItem("local_business_requests");
    if (local) {
      const current: BusinessRequest[] = JSON.parse(local);
      const updated = current.map((r) => (r.id === id ? { ...r, status } : r));
      localStorage.setItem("local_business_requests", JSON.stringify(updated));
    }
  }

  if (!db) return;

  try {
    const ref = doc(db, BUSINESS_REQUESTS_COLLECTION, id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, { status, updatedAt: Timestamp.now() });
    }
  } catch (error) {
    console.error("Error updating business request status:", error);
  }
}

