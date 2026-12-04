"use client";

import ListingBrowser from "@/components/ListingBrowser";

export default function StudentsPage() {
  return (
    <ListingBrowser
      eyebrow="سكن طلابي"
      title={
        <>
          سكن <span className="text-gradient">الشباب</span>
        </>
      }
      description="أفضل الخيارات المتاحة لطلاب جامعة النجاح الوطنية في نابلس. سكنات موثوقة وقريبة من الحرم الجامعي."
      propertyType="student_housing"
      category="students"
      showCollegeFilter
      showUnitFilter
      showFeatureFilter
      emptyText="لا توجد سكنات معروضة حالياً تطابق بحثك"
      showStudentGuide
    />
  );
}
