export type Lang = "en" | "pt" | "es" | "it" | "ro";
export type Mode = "residential" | "short";
export type Category = "all" | "shared" | "flat" | "studio" | "ensuite";
export type ListingCategory = Exclude<Category, "all">;
export type Area = "all" | "south" | "north" | "eastwest";
export type ListingArea = Exclude<Area, "all">;
export type Schedule = "nine" | "shift" | "student";
export type Vibe = "quiet" | "balanced" | "social";
export type Cleanliness = "strict" | "standard";
export type RightToRent = "citizen" | "evisa" | "pending";
export type Nights = 7 | 14 | 30 | 60;
export type MobileTab = "explore" | "match" | "saved" | "whatsapp";

export interface Listing {
  id: string;
  category: ListingCategory;
  area: ListingArea;
  neighbourhood: string;
  address: string;
  postcode: string;
  tube: string;
  walkMin: number;
  monthly: number;
  nightly: number;
  billsIncluded: boolean;
  availableFrom: string;
  photos: string[];
  floor: 0 | 1 | 2 | 3;
  schedule: Schedule;
  vibe: Vibe;
  cleanliness: Cleanliness;
  titles: Record<Lang, string>;
  descriptions: Record<Lang, string>;
}

export interface MatchPrefs {
  schedule: Schedule;
  vibe: Vibe;
  cleanliness: Cleanliness;
}
