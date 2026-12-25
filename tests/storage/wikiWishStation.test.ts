import { describe, expect, it } from "vitest";
import {
  clampDevelopmentIndex,
  developmentIndexOfChief,
  wishSigilsAt,
} from "@/service/wikiWishStation";
import { shopSections } from "@/data/game/wishStation";
import { emptyChief } from "./fixtures";

describe("wish station wiki", () => {
  it("lists the General Shop first, then the building sections", () => {
    expect(shopSections[0].id).toBe("general");
    expect(shopSections).toHaveLength(13);
  });

  it("keeps the Development Index inside the range the package accepts", () => {
    expect(clampDevelopmentIndex(0)).toBe(1);
    expect(clampDevelopmentIndex(25_000_000)).toBe(9_999_999);
    expect(clampDevelopmentIndex(2_750_000.9)).toBe(2_750_000);
  });

  it("adds the Farm range to the fixed Development Index reward", () => {
    // Tier 3 pays 2,000 a day. The Farm adds 4 collections of 200 to 400.
    const result = wishSigilsAt(2_750_000, true);

    expect(result.tier?.id).toBe("tier-3");
    expect(result.perDay).toEqual({ min: 2800, max: 3600 });
    expect(result.perWeek).toEqual({ min: 19_600, max: 25_200 });
  });

  it("pays only the Development Index reward without the Farm", () => {
    expect(wishSigilsAt(1, false).perDay).toEqual({ min: 1600, max: 1600 });
  });
});

describe("Development Index of a chief", () => {
  it("adds the index of the held building levels", () => {
    const chief = { ...emptyChief(), buildings: { furnace: { level: "3" } } };

    // Furnace level 3 has a Development Index of 3,000 in the package.
    expect(developmentIndexOfChief(chief)).toBe(3000);
  });

  it("stays at 1 for a chief with no buildings", () => {
    expect(developmentIndexOfChief(emptyChief())).toBe(1);
  });
});
