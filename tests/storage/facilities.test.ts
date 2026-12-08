import { describe, expect, it } from "vitest";
import {
  facilitiesPower,
  facilitiesWithoutPower,
  isFacilityUnlocked,
  withFacilityBuilt,
} from "@/service/buildings";
import { summarizePower } from "@/service/overviewPower";
import { facilitiesPossiblePower } from "@/service/overviewPowerMax";
import { allBuildings, allFacilities } from "@/data/game/buildings";
import { emptyChief, startedDaysAgo, veteranChief } from "./fixtures";

const facility = (id: string) =>
  allFacilities.find((entry) => entry.id === id)!;

const built = (ids: string[]) =>
  ids.reduce((chief, id) => withFacilityBuilt(chief, id, true), veteranChief());

describe("facility power", () => {
  it("is 0 when no facility is built", () => {
    expect(facilitiesPower(veteranChief())).toBe(0);
  });

  it("adds the power of each built facility", () => {
    // Hero Hall 50, Explorer's Cabin 50 and Arena 100.
    expect(
      facilitiesPower(built(["hero-hall", "explorers-cabin", "arena"])),
    ).toBe(200);
    expect(facilitiesPower(built(["monument"]))).toBe(100);
  });

  it("ignores a facility that is marked not built", () => {
    const chief = withFacilityBuilt(built(["arena"]), "arena", false);

    expect(facilitiesPower(chief)).toBe(0);
  });

  it("adds nothing for a built facility that has no power in the package, and counts it", () => {
    expect(facility("suggestion-box").power).toBeUndefined();

    const chief = built(["suggestion-box", "arena"]);

    expect(facilitiesPower(chief)).toBe(100);
    expect(facilitiesWithoutPower(chief)).toBe(1);
    expect(facilitiesWithoutPower(built(["arena"]))).toBe(0);
  });
});

describe("a facility with no unlock level", () => {
  it("has no Furnace gate, so it is unlocked for every chief", () => {
    const monument = facility("monument");

    expect(monument.unlockFurnaceLevel).toBeUndefined();
    expect(isFacilityUnlocked(emptyChief(), monument)).toBe(true);
  });

  it("still waits for its Furnace level when it has one", () => {
    const heroHall = facility("hero-hall");

    expect(isFacilityUnlocked(emptyChief(), heroHall)).toBe(false);
    expect(
      isFacilityUnlocked(
        { ...emptyChief(), buildings: { furnace: { level: "4" } } },
        heroHall,
      ),
    ).toBe(true);
  });
});

describe("the possible facility power", () => {
  it("opens every facility from the first day, because the server age gates only Fire Crystal levels", () => {
    // Nine facilities have power: 50 + 100 + 100 + 100 + 100 + 50 + 100 + 100 + 100.
    expect(facilitiesPossiblePower(veteranChief())).toBe(800);
    expect(
      facilitiesPossiblePower({
        ...emptyChief(),
        serverStartDate: startedDaysAgo(0),
      }),
    ).toBe(800);
  });
});

describe("the Buildings row of the power overview", () => {
  const row = (chief: ReturnType<typeof veteranChief>) =>
    summarizePower(chief).rows.find((entry) => entry.id === "buildings")!;

  it("adds the power of the built facilities to the power of the buildings", () => {
    const none = row(veteranChief());
    const withFacilities = row(built(["hero-hall", "arena"]));

    expect(withFacilities.power - none.power).toBe(150);
  });

  it("lists a built facility with no power as an item without a value", () => {
    expect(row(veteranChief()).withoutValue).toBe(0);
    expect(row(built(["suggestion-box"])).withoutValue).toBe(1);
  });

  it("includes the facilities in the possible power", () => {
    const everyBuildingAtTheTop = allBuildings.reduce(
      (sum, building) => sum + building.levels.at(-1)!.power,
      0,
    );

    expect(row(veteranChief()).possible).toBe(everyBuildingAtTheTop + 800);
  });
});
