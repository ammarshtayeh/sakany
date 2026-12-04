"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  Download,
  Home,
  LayoutDashboard,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import OwnerActionModal from "./OwnerActionModal";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import { isAdminUser } from "@/lib/auth-service";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  readonly standalone?: boolean;
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"rent" | "sale">("rent");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<"students" | "properties" | null>(null);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = storedTheme === "dark" || (!storedTheme && systemPrefersDark);

    if (shouldUseDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    window.setTimeout(() => setIsDark(shouldUseDark), 0);
  }, []);

  const toggleTheme = () => {
    if (document.documentElement.classList.contains("dark")) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDark(true);
    }
  };

  useEffect(() => {
    if (!auth) {
      return;
    }

    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) {
        return;
      }

      setCurrentUser(user);

      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const userIsAdmin = await isAdminUser(user);
        if (isMounted) {
          setIsAdmin(userIsAdmin);
        }
      } catch (error) {
        console.error("Failed to read user role:", error);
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

  useEffect(() => {
    // Register Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("SW Registered", reg))
        .catch((err) => console.error("SW Registration failed", err));
    }

    // Detect iOS (including modern iPads)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroidDevice = /android/.test(userAgent);
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as NavigatorWithStandalone).standalone);

    window.setTimeout(() => {
      setIsIOS(isIOSDevice);
      setIsAndroid(isAndroidDevice);
      setIsStandalone(isStandaloneMode);
    }, 0);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("local_admin");
    localStorage.removeItem("local_owner");
    if (auth) {
      void signOut(auth);
    }
    setCurrentUser(null);
    setIsAdmin(false);
    window.location.href = "/";
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  const studentLinks = [
    { name: "سكن شباب", href: "/students" },
    { name: "سكن طالبات", href: "/studentesses" },
    { name: "شريك سكن", href: "/roommate" },
    { name: "خدمات حول سكن الطلاب", href: "/nearby-services" },
  ];
  const propertyLinks = [
    { name: "شقق للإيجار", href: "/rentals" },
    { name: "عقارات للبيع", href: "/sales" },
    { name: "مكاتب", href: "/offices" },
    { name: "مستودعات", href: "/warehouses" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 border-b border-border bg-white/95 backdrop-blur-xl ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="flex h-14 w-full items-center gap-2 px-4 lg:px-6">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-slate-100 bg-white p-0.5">
                <Image
                  src="/logo.png"
                  alt="لوجو سكنو"
                  width={72}
                  height={72}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold leading-none text-slate-900">
                  سكنو
                </span>
                <span className="mt-0.5 text-xs font-semibold text-slate-600">
                  SAKANNU
                </span>
              </div>
            </Link>

            <div className="hidden min-w-0 items-center gap-0.5 lg:flex">
              <Link
                href="/"
                className="rounded-lg px-3 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
              >
                الرئيسية
              </Link>
              <div className="group relative">
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                >
                  سكن طلابي
                  <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                </button>
                <div className="invisible absolute right-0 top-full z-50 pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="min-w-52 rounded-xl border border-border bg-white p-1 shadow-lg">
                    {studentLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block rounded-lg px-3 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <div className="group relative">
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                >
                  عقارات
                  <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                </button>
                <div className="invisible absolute right-0 top-full z-50 pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="min-w-48 rounded-xl border border-border bg-white p-1 shadow-lg">
                    {propertyLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block rounded-lg px-3 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="ms-auto hidden shrink-0 items-center gap-1.5 lg:flex">
              {currentUser ? (
                <div className="flex items-center gap-2 border-l border-slate-200 pl-2 h-8">
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      className="text-slate-800 hover:text-primary font-bold transition-colors text-sm whitespace-nowrap"
                    >
                      الإدارة
                    </Link>
                  ) : (
                    <Link
                      href="/owner/dashboard"
                      className="text-slate-800 hover:text-primary font-bold transition-colors text-sm whitespace-nowrap"
                    >
                      لوحة المالك
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="text-slate-800 hover:text-danger font-bold transition-colors text-sm whitespace-nowrap"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              ) : null}
              <div className="group relative">
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-white"
                >
                  لأصحاب العقارات
                  <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />
                </button>
                <div className="invisible absolute left-0 top-full z-50 pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="min-w-48 rounded-xl border border-border bg-white p-1 text-right shadow-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setModalMode("rent");
                        setIsOwnerModalOpen(true);
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-right text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                    >
                      عرض عقار للطلاب
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModalMode("sale");
                        setIsOwnerModalOpen(true);
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-right text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                    >
                      عرض عقار للبيع
                    </button>
                    <Link
                      href={currentUser ? (isAdmin ? "/admin" : "/owner/dashboard") : "/owner/login"}
                      className="block rounded-lg px-3 py-2 text-sm font-bold text-slate-800 hover:bg-primary/5 hover:text-primary"
                    >
                      {currentUser ? (isAdmin ? "الإدارة" : "لوحة المالك") : "دخول الملاك"}
                    </Link>
                  </div>
                </div>
              </div>
              {deferredPrompt && (
                <button
                  onClick={handleInstallClick}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 text-primary border border-primary/20 rounded-xl font-black text-xs hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/5 active:scale-95"
                >
                  <Download size={16} />
                  تثبيت التطبيق
                </button>
              )}
              <button
                onClick={toggleTheme}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary/50 dark:hover:border-primary/50 transition-all cursor-pointer"
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <a
                href="tel:+97059537190"
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary/50 dark:hover:border-primary/50 transition-all"
              >
                <Phone size={16} />
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              {deferredPrompt && (
                <button
                  onClick={handleInstallClick}
                  className="p-2.5 bg-primary/10 text-primary border border-primary/20 rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm active:scale-90"
                >
                  <Download size={20} />
                </button>
              )}
              <button
                onClick={toggleTheme}
                className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-90 shadow-sm cursor-pointer"
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-slate-900 dark:text-white p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-90 shadow-sm cursor-pointer"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
      </nav>

      {/* Mobile Menu Overlay & Drawer (Moved outside nav for proper visibility) */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[60] lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 bottom-0 right-0 w-[85%] max-w-[320px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-[100] lg:hidden flex flex-col shadow-[-20px_0_60px_rgba(0,0,0,0.15)] overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 pb-2 flex flex-col gap-6 text-right w-full">
                <div className="flex justify-between items-center w-full">
                  <button
                    onClick={toggleTheme}
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
                  >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={24} />
                  </button>
                </div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white pr-2 w-full">
                  القائمة
                </h2>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-primary/5 p-3 text-primary"
                >
                  <Home size={18} />
                  <span className="text-base font-bold">الرئيسية</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileGroup((current) => (current === "students" ? null : "students"))}
                  className="flex w-full items-center justify-between rounded-xl p-3 text-slate-800 hover:bg-slate-50"
                >
                  <ChevronDown size={16} className={mobileGroup === "students" ? "rotate-180" : ""} />
                  <span className="text-base font-bold">سكن طلابي</span>
                </button>
                {mobileGroup === "students" &&
                  studentLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="block rounded-xl px-3 py-2 text-right text-sm font-bold text-slate-700 hover:bg-primary/5 hover:text-primary"
                    >
                      {link.name}
                    </Link>
                  ))}
                <button
                  type="button"
                  onClick={() => setMobileGroup((current) => (current === "properties" ? null : "properties"))}
                  className="flex w-full items-center justify-between rounded-xl p-3 text-slate-800 hover:bg-slate-50"
                >
                  <ChevronDown size={16} className={mobileGroup === "properties" ? "rotate-180" : ""} />
                  <span className="text-base font-bold">عقارات</span>
                </button>
                {mobileGroup === "properties" &&
                  propertyLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="block rounded-xl px-3 py-2 text-right text-sm font-bold text-slate-700 hover:bg-primary/5 hover:text-primary"
                    >
                      {link.name}
                    </Link>
                  ))}
                {currentUser ? (
                  <div className="pt-4 border-t border-slate-50 mt-4 space-y-2">
                    {isAdmin ? (
                      <Link
                        href="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex flex-row-reverse items-center gap-4 p-4 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all"
                      >
                        <Settings size={22} className="text-slate-400" />
                        <span className="text-lg font-bold flex-1 text-right">
                          لوحة الإدارة للموقع
                        </span>
                      </Link>
                    ) : (
                      <Link
                        href="/owner/dashboard"
                        onClick={() => setIsOpen(false)}
                        className="flex flex-row-reverse items-center gap-4 p-4 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all"
                      >
                        <LayoutDashboard size={22} className="text-slate-400" />
                        <span className="text-lg font-bold flex-1 text-right">
                          لوحة التحكم للملاك
                        </span>
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                      className="flex flex-row-reverse items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all w-full text-right"
                    >
                      <X size={22} className="text-red-400" />
                      <span className="text-lg font-bold flex-1 text-right">
                        تسجيل الخروج
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-slate-50 mt-4 space-y-2">
                    <Link
                      href="/owner/login"
                      onClick={() => setIsOpen(false)}
                      className="flex flex-row-reverse items-center gap-4 p-4 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all"
                    >
                      <LayoutDashboard size={22} className="text-slate-400" />
                      <span className="text-lg font-bold flex-1 text-right">
                        دخول الملاك
                      </span>
                    </Link>
                  </div>
                )}

                {/* PWA Install Button - Show more reliably */}
                {(deferredPrompt || isIOS || isAndroid) && !isStandalone && (
                    <button
                      onClick={() => {
                        if (isIOS) {
                          setShowIOSGuide(true);
                        } else if (deferredPrompt) {
                          handleInstallClick();
                        } else {
                          alert(
                            "لتثبيت التطبيق على أندرويد، اضغط على النقاط الثلاث في المتصفح ثم اختر 'تثبيت التطبيق'.",
                          );
                        }
                        setIsOpen(false);
                      }}
                      className="flex flex-row-reverse items-center gap-4 p-4 rounded-2xl text-primary bg-primary/10 border-2 border-primary/20 hover:bg-primary/20 transition-all w-full mt-4"
                    >
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
                        <Download size={22} />
                      </div>
                      <span className="text-xl font-black flex-1 text-right">
                        تثبيت تطبيق سكنو
                      </span>
                    </button>
                  )}
              </div>

              {/* Footer Buttons */}
              <div className="p-6 border-t border-slate-50 space-y-3">
                <button
                  onClick={() => {
                    setModalMode("rent");
                    setIsOwnerModalOpen(true);
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center w-full py-4 bg-primary text-white rounded-[1.5rem] font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  عرض عقار للطلاب
                </button>
                <button
                  onClick={() => {
                    setModalMode("sale");
                    setIsOwnerModalOpen(true);
                    setIsOpen(false);
                  }}
                  className="flex items-center justify-center w-full py-4 bg-white border-2 border-primary text-primary rounded-[1.5rem] font-black text-lg hover:bg-primary/5 active:scale-[0.98] transition-all"
                >
                  عرض عقار للبيع
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* iOS Install Guide Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIOSGuide(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-start mb-6">
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-2 bg-slate-100 rounded-xl text-slate-400"
                >
                  <X size={20} />
                </button>
                <div className="bg-primary/10 p-3 rounded-2xl text-primary">
                  <Download size={24} />
                </div>
              </div>

              <div className="text-right space-y-4">
                <h3 className="text-2xl font-black text-slate-900">
                  تثبيت سكنو على آيفون
                </h3>
                <p className="text-slate-600 font-bold leading-relaxed">
                  لثبيت التطبيق على جهازك، يرجى اتباع الخطوات التالية في متصفح
                  Safari:
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex flex-row-reverse items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-black text-slate-500 mt-1">
                      1
                    </div>
                    <p className="flex-1 text-slate-700 font-bold text-sm">
                      إضغط على زر المشاركة{" "}
                      <span className="inline-block p-1 bg-slate-100 rounded mx-1 text-blue-500">
                        ↑
                      </span>{" "}
                      في المحرك السفلي.
                    </p>
                  </div>
                  <div className="flex flex-row-reverse items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-black text-slate-500 mt-1">
                      2
                    </div>
                    <p className="flex-1 text-slate-700 font-bold text-sm">
                      قم بالتمرير للأسفل واختر &quot;إضافة إلى الشاشة الرئيسية&quot; (Add
                      to Home Screen).
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full py-4 mt-6 bg-slate-900 text-white rounded-2xl font-black text-lg transition-all active:scale-95"
                >
                  حسناً، فهمت
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <OwnerActionModal
        isOpen={isOwnerModalOpen}
        onClose={() => setIsOwnerModalOpen(false)}
        mode={modalMode}
      />
    </>
  );
}
