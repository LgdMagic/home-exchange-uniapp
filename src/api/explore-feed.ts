import { http } from "@/utils/request";

export interface ExploreFeedHeader {
  en: string;
  zh: string;
  subtitle: string;
}

export interface ExploreCityCard {
  cityId: string;
  cityName: string | null;
  coverImageKey: string | null;
  description: string | null;
}

export interface ExploreWomenSafeCard {
  id: string;
  name: string;
  cityName: string | null;
  coverUrl: string | null;
  hostLabel: string;
  homeTypeLabel: string;
  badge: string;
}

export interface ExploreDiscoverCard {
  id: string;
  name: string;
  cityName: string | null;
  placeName: string | null;
  hostNickname: string | null;
  coverUrl: string | null;
}

export interface ExploreCityRef {
  cityId: string;
  cityName: string | null;
}

export interface ExploreLivingInCityCard {
  imageKey: string | null;
  title: string;
  cityName: string;
  quote: string;
}

export interface ExploreStoryCard {
  imageKey: string | null;
  title: string;
  memberName: string;
  cityName: string;
  quote: string;
}

export interface ExploreFeed {
  header: ExploreFeedHeader;
  wantedCities: {
    visible: boolean;
    title: string;
    lead: string;
    showAll: boolean;
    items: ExploreCityCard[];
  };
  livingInCity: {
    visible: boolean;
    title: string;
    en: string;
    lead: string;
    readStory: string;
    item?: ExploreLivingInCityCard | null;
  };
  stories: {
    visible: boolean;
    title: string;
    en: string;
    lead: string;
    readStory: string;
    /** 已保存的 Stiry。未保存时缺省或为 null。 */
    stiry?: ExploreStoryCard | null;
    /** 旧响应用数组；只取第一条作为 Stiry。 */
    items?: ExploreStoryCard[];
    weekend?: ExploreFeed["weekend"] | null;
  };
  weekend?: {
    visible: boolean;
    title: string;
    readStory: string;
    text1: string | null;
    text2: string | null;
    departureCity: ExploreCityRef | null;
    arrivalCity: ExploreCityRef | null;
    livingDays: number | null;
  };
  womenSafeHomes: {
    visible: boolean;
    title: string;
    lead: string;
    showAll: boolean;
    items: ExploreWomenSafeCard[];
  };
  discoverHomes: {
    visible: boolean;
    title: string;
    lead: string[];
    showAll: boolean;
    items: ExploreDiscoverCard[];
  };
}

export function getExploreFeed() {
  return http.get<ExploreFeed>("/customer/explore-feed", { withAuth: false });
}

/** 封面只接受 https。签名地址不落本地，调用方也不要打印。 */
export function httpsCover(url: string | null | undefined): string {
  if (url && url.startsWith("https://")) return url;
  return "";
}
