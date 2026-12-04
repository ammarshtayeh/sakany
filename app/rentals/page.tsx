"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function RentalsPage() {
  return (
    <ListingBrowser
      eyebrow="Apartment Rentals"
      title={
        <>
          شقق <span className="text-gradient">للإيجار</span>
        </>
      }
      description="شقق سكنية للإيجار الشهري في المدن الفلسطينية، مع إمكانية التصفية حسب المدينة والجامعة."
      propertyType="apartment_rental"
      priceCap={8000}
      showUnitFilter
      emptyText="لا توجد شقق للإيجار تطابق بحثك"
    />
  );
}
