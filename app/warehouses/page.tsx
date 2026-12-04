"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function WarehousesPage() {
  return (
    <ListingBrowser
      eyebrow="مستودعات"
      title={
        <>
          مستودعات <span className="text-gradient">للإيجار</span>
        </>
      }
      description="مستودعات ومساحات تخزين للإيجار الشهري، مع التصفية حسب المدينة والسعر والمساحة."
      propertyType="warehouse"
      priceCap={30000}
      emptyText="لا توجد مستودعات تطابق بحثك"
    />
  );
}
