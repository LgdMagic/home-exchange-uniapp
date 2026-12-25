import { http } from "@/utils/request";
import type { ExploreCityCard } from "@/api/explore-feed";

export type { ExploreCityCard };

export interface ExploreCities {
  searchPlaceholder: string;
  featured: {
    visible: boolean;
    title: string;
    lead: string;
    en: string;
    season: string;
    find: string;
    items: ExploreCityCard[];
  };
  cities: {
    visible: boolean;
    title: string;
    more: string;
    items: ExploreCityCard[];
  };
}

export function getExploreCities(name?: string) {
  const trimmed = name?.trim();
  return http.get<ExploreCities>("/customer/explore-cities", {
    withAuth: false,
    data: trimmed ? { name: trimmed } : undefined,
  });
}
