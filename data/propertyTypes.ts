import type { PropertyType } from "@/data/mockData";

export const propertyTypeOptions: {
  id: PropertyType;
  label: string;
  href: string;
  description: string;
}[] = [
  {
    id: "student_housing",
    label: "سكن طلابي",
    href: "/students",
    description: "سكن شباب وطالبات قرب الجامعات",
  },
  {
    id: "apartment_rental",
    label: "استئجار شقق",
    href: "/rentals",
    description: "شقق سكنية للإيجار الشهري",
  },
  {
    id: "property_sale",
    label: "بيع عقارات",
    href: "/sales",
    description: "شقق وفلل وأراضٍ للبيع",
  },
  {
    id: "office",
    label: "مكاتب",
    href: "/offices",
    description: "مكاتب للإيجار الشهري",
  },
  {
    id: "warehouse",
    label: "مستودعات",
    href: "/warehouses",
    description: "مستودعات ومساحات تخزين للإيجار",
  },
];

export function propertyTypeLabel(propertyType?: PropertyType) {
  return (
    propertyTypeOptions.find((option) => option.id === propertyType)?.label ??
    "سكن طلابي"
  );
}

export function listingPropertyType(propertyType?: PropertyType): PropertyType {
  return propertyType ?? "student_housing";
}
