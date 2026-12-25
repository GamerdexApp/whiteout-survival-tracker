import { describe, expect, it } from "vitest";
import { plannerSummaryOf } from "@/service/overviewPlanner";
import { emptyChief, withInventory } from "./fixtures";

const rowOf = (chief: ReturnType<typeof emptyChief>, itemId: string) =>
  plannerSummaryOf(chief).rows.find((row) => row.itemId === itemId)!;

describe("overview planner shortages", () => {
  const planning = {
    ...emptyChief(),
    buildings: { furnace: { level: "1", goal: "10" } },
  };

  it("counts loose stock, packs and Secured packs for a base resource", () => {
    const chief = withInventory(planning, {
      wood: 5,
      "wood-1m": 2,
      "wood-1m-secured": 1,
    });
    const wood = rowOf(chief, "wood");

    // Furnace 1 to 10 needs 1,517,160 Wood. The loose 5 alone would leave it short.
    expect(wood.need).toBe(1_517_160);
    expect(wood.have).toBe(3_000_005);
    expect(wood.short).toBe(0);
  });

  it("counts only the held amount for items that are not base resources", () => {
    const chief = withInventory(planning, { steel: 7, "wood-1m": 2 });

    expect(rowOf(chief, "steel").have).toBe(7);
  });
});
