import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sakannu.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "سكنو | المنصة الفلسطينية للإعلانات العقارية",
  description:
    "المنصة الفلسطينية للإعلانات العقارية: سكن طلابي، شقق للإيجار، وعقارات للبيع في مدن فلسطين.",
  keywords: [
    "سكن طلاب نابلس",
    "سكن طالبات نابلس",
    "جامعة النجاح",
    "سكن جامعة النجاح",
    "شقق للإيجار نابلس",
    "سكن طلابي فلسطين",
    "الحرم الجديد",
    "الحرم القديم",
    "رفيديا",
    "شارع تونس",
    "سكن آمن للطالبات",
    "استوديو للطلاب",
    "غرف للإيجار نابلس",
    "سكنو",
    "sakannu",
  ],
  authors: [{ name: "سكنو - Sakannu" }],
  creator: "عمار اشتية",
  publisher: "سكنو",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "سكنو",
  },
  openGraph: {
    type: "website",
    locale: "ar_PS",
    url: "https://sakannu.vercel.app",
    siteName: "سكنو - المنصة الفلسطينية للإعلانات العقارية",
    title: "سكنو | المنصة الفلسطينية للإعلانات العقارية",
    description:
      "المنصة الفلسطينية للإعلانات العقارية: سكن طلابي، شقق للإيجار، وعقارات للبيع في مدن فلسطين.",
    images: [
      {
        url: "/images/hero.png",
        width: 1200,
        height: 630,
        alt: "سكنو - المنصة الفلسطينية للإعلانات العقارية",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "سكنو | المنصة الفلسطينية للإعلانات العقارية",
    description:
      "المنصة الفلسطينية للإعلانات العقارية في كل مدن فلسطين",
    images: ["/images/hero.png"],
    creator: "@sakannu_ps",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google-site-verification-code", // سيتم تحديثه لاحقاً
  },
};

export const viewport = {
  themeColor: "#1e3a5f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased font-almarai">{children}</body>
    </html>
  );
}
