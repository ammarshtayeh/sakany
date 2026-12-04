export type City = {
  id: string;
  name: string;
};

export type University = {
  id: string;
  name: string;
  cityId: string;
};

export const cities: City[] = [
  { id: "nablus", name: "نابلس" },
  { id: "ramallah", name: "رام الله" },
  { id: "jenin", name: "جنين" },
  { id: "tulkarm", name: "طولكرم" },
  { id: "qalqilya", name: "قلقيلية" },
  { id: "hebron", name: "الخليل" },
];

export const universities: University[] = [
  { id: "najah", name: "جامعة النجاح الوطنية", cityId: "nablus" },
  { id: "quds", name: "جامعة القدس", cityId: "ramallah" },
  { id: "birzeit", name: "جامعة بيرزيت", cityId: "ramallah" },
  { id: "aau", name: "الجامعة العربية الأمريكية", cityId: "jenin" },
  { id: "ptuk", name: "جامعة فلسطين التقنية", cityId: "tulkarm" },
  { id: "ppu", name: "جامعة بوليتكنك فلسطين", cityId: "hebron" },
];

export function cityName(id?: string) {
  return cities.find((city) => city.id === id)?.name;
}

export function universityName(id?: string) {
  return universities.find((university) => university.id === id)?.name;
}
