import type { SFSymbol } from "expo-symbols";

import type { TabAction } from "@/components/tab-action-shared";

import { palette } from "./theme";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: string;
  web: string;
}

export const tabs: AppTab[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "courses", title: "Courses", sf: { default: "book", selected: "book.fill" }, md: "menu_book", web: "menu_book" },
  { name: "social", title: "Social", sf: { default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }, md: "forum", web: "forum" },
  { name: "profile", title: "Profile", sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" }, md: "account_circle", web: "account_circle" },
];

export const tabAction: TabAction = { title: "Upload", sf: "square.and.arrow.up", md: "upload", web: "upload", href: "/upload" };

export const accent = palette.light.primary;
export const accentTint = palette.light.secondary;
