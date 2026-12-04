"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function StudentessesPage() {
  return (
    <ListingBrowser
      eyebrow="سكن طالبات"
      title={
        <>
          سكن <span className="text-pink-600">الطالبات</span>
        </>
      }
      description="نوفر لكِ أرقى السكنات في مدينة نابلس، مع ضمان الخصوصية والقرب من كليات جامعة النجاح."
      propertyType="student_housing"
      category="studentesses"
      accent="pink"
      showCollegeFilter
      showUnitFilter
      showFeatureFilter
      emptyText="لا توجد سكنات معروضة حالياً تطابق بحثكِ"
      showStudentGuide
    />
  );
}
