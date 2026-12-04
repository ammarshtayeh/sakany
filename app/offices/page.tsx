"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function OfficesPage() {
  return (
    <ListingBrowser
      eyebrow="مكاتب"
      title={
        <>
          مكاتب <span className="text-gradient">للإيجار</span>
        </>
      }
      description="مكاتب تجارية وإدارية للإيجار الشهري في المدن الفلسطينية، مع التصفية حسب المدينة والسعر."
      propertyType="office"
      priceCap={20000}
      emptyText="لا توجد مكاتب تطابق بحثك"
    />
  );
}
