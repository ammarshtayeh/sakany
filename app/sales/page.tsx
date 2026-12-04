"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function SalesPage() {
  return (
    <ListingBrowser
      eyebrow="Property Sales"
      title={
        <>
          عقارات <span className="text-gradient">للبيع</span>
        </>
      }
      description="شقق وفلل وأراضٍ للبيع. صفِّ النتائج حسب المدينة، والسعر، والقرب من الجامعة إن وُجد."
      propertyType="property_sale"
      priceCap={1000000}
      emptyText="لا توجد عقارات للبيع تطابق بحثك"
    />
  );
}
