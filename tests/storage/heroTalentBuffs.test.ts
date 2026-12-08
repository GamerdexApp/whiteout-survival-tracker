import { describe, expect, it } from "vitest";
import type { HeroState, Playthrough } from "@/types/app";
import { chiefBuffs } from "@/service/bonuses";
import { buildHeroViews, countedTalentLevel } from "@/service/heroes";
import { veteranChief } from "./fixtures";

const withHeroes = (heroes: Record<string, HeroState>): Playthrough => ({
  ...veteranChief(),
  heroes,
});

const total = (chief: Playthrough, statKey: string) =>
  chiefBuffs(chief).categories.find((category) => category.statKey === statKey)
    ?.total;

const talentLevel = (chief: Playthrough, heroId: string) =>
  countedTalentLevel(
    buildHeroViews(chief).find((view) => view.hero.id === heroId)!,
  );

describe("the talent of Natalia in the Bonuses", () => {
  it("gives Troops Attack and Troops Defense, 2 percent for each talent level", () => {
    const chief = withHeroes({ natalia: { owned: true, star: 5, talent: 5 } });

    expect(total(chief, "troops-attack")).toBe(10);
    expect(total(chief, "troops-defense")).toBe(10);
    expect(total(chief, "troops-lethality")).toBeUndefined();
    expect(total(chief, "troops-health")).toBeUndefined();
  });

  it("counts only the talent levels that the star has unlocked", () => {
    const chief = withHeroes({ natalia: { owned: true, star: 3, talent: 5 } });

    expect(talentLevel(chief, "natalia")).toBe(3);
    expect(total(chief, "troops-attack")).toBe(6);
  });

  it("counts the saved level when it is lower than the unlocked levels", () => {
    const chief = withHeroes({ natalia: { owned: true, star: 5, talent: 2 } });

    expect(talentLevel(chief, "natalia")).toBe(2);
    expect(total(chief, "troops-defense")).toBe(4);
  });

  it("adds nothing at star 0, because no talent level is unlocked yet", () => {
    const chief = withHeroes({ natalia: { owned: true, star: 0 } });

    expect(talentLevel(chief, "natalia")).toBe(0);
    expect(total(chief, "troops-attack")).toBeUndefined();
  });

  it("adds nothing for a hero that is not owned", () => {
    const chief = withHeroes({ natalia: { owned: false, star: 5, talent: 5 } });

    expect(total(chief, "troops-attack")).toBeUndefined();
  });
});

describe("the talent of Jeronimo in the Bonuses", () => {
  it("gives Troops Lethality and Troops Health, 3 percent for each talent level", () => {
    const chief = withHeroes({ jeronimo: { owned: true, star: 5, talent: 5 } });

    expect(total(chief, "troops-lethality")).toBe(15);
    expect(total(chief, "troops-health")).toBe(15);
    expect(total(chief, "troops-attack")).toBeUndefined();
  });

  it("counts only the talent levels that the star has unlocked", () => {
    const chief = withHeroes({ jeronimo: { owned: true, star: 2, talent: 4 } });

    expect(total(chief, "troops-lethality")).toBe(6);
  });

  it("adds up with Natalia into the four troop stats", () => {
    const chief = withHeroes({
      natalia: { owned: true, star: 5, talent: 5 },
      jeronimo: { owned: true, star: 5, talent: 5 },
    });

    expect([
      total(chief, "troops-attack"),
      total(chief, "troops-defense"),
      total(chief, "troops-lethality"),
      total(chief, "troops-health"),
    ]).toEqual([10, 10, 15, 15]);
  });
});

describe("a hero with no talent", () => {
  it("has no talent level to count", () => {
    const chief = withHeroes({ smith: { owned: true, star: 5, talent: 5 } });

    expect(talentLevel(chief, "smith")).toBe(0);
  });
});
