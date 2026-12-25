import type { Playthrough } from "@/types/app";
import { buildViews, summarize } from "@/service/buildings";
import {
  calculateWishSigils,
  findDevelopmentIndexTier,
  MAX_DEVELOPMENT_INDEX,
  MIN_DEVELOPMENT_INDEX,
} from "@/data/game/wishStation";

export const clampDevelopmentIndex = (value: number) =>
  Math.min(
    MAX_DEVELOPMENT_INDEX,
    Math.max(MIN_DEVELOPMENT_INDEX, Math.trunc(value)),
  );

/** The Development Index of a chief: the sum of the index of its buildings, kept inside the range of the table. */
export const developmentIndexOfChief = (chief: Playthrough) =>
  clampDevelopmentIndex(summarize(buildViews(chief)).developmentIndex);

/** The Wish Sigils each day and week at a Development Index, with the reward tier that holds it. */
export const wishSigilsAt = (
  developmentIndex: number,
  farmUnlocked: boolean,
) => {
  const result = calculateWishSigils({
    developmentIndex: clampDevelopmentIndex(developmentIndex),
    farmUnlocked,
  });
  return { ...result, tier: findDevelopmentIndexTier(result.tierId) };
};
