import {
  calculateWishSigils,
  developmentIndexRewards,
  WISH_SIGIL_CALCULATOR,
  wishes,
  wishShop,
} from "whiteout-survival-data";
import type {
  DevelopmentIndexTier,
  Wish,
  WishShopSection,
} from "whiteout-survival-data";

export { calculateWishSigils, WISH_SIGIL_CALCULATOR };

export const GENERAL_SHOP_ID = "general";
export const MIN_DEVELOPMENT_INDEX = 1;
export const MAX_DEVELOPMENT_INDEX = 9_999_999;

export const allWishes: Wish[] = wishes().get();
export const developmentIndexTiers: DevelopmentIndexTier[] =
  developmentIndexRewards().get();

const sections: WishShopSection[] = wishShop().get();
export const shopSections: WishShopSection[] = [
  ...sections.filter((section) => section.id === GENERAL_SHOP_ID),
  ...sections.filter((section) => section.id !== GENERAL_SHOP_ID),
];

export const findShopSection = (id: string) =>
  shopSections.find((section) => section.id === id);

export const findDevelopmentIndexTier = (id: string) =>
  developmentIndexTiers.find((tier) => tier.id === id);
