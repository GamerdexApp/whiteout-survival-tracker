import { describe, expect, it } from "vitest";
import type { HeroGearPiece, HeroGearSet, Playthrough } from "@/types/app";
import {
  bearCalcFileText,
  bearCalcOptionsOf,
  bearCalcPetNames,
  bearCalcProfileOf,
  bearCalcStarterCount,
  defaultBearCalcOptions,
  starLevelOf,
  tierLabelOf,
  withBearExport,
} from "@/service/bearCalcExport";
import { gearStatsOf } from "@/service/bearCalcGear";
import { chiefBuffs } from "@/service/bonuses";
import { statEntry } from "@/data/game/heroGear";
import { veteranChief } from "./fixtures";

const chief = {
  ...veteranChief(),
  heroes: {
    jeronimo: { owned: true, star: 3, tier: 2, weapon: 4 },
    natalia: { owned: true, star: 5, tier: 0, weapon: 12, level: 80 },
  },
  buildings: {
    "infantry-camp": { level: "FC 6" },
    "lancer-camp": { level: "FC 3-2" },
  },
  pets: {
    "cave-lion": { unlocked: true, level: 100, advanced: true },
    "snow-ape": { unlocked: true, level: 100, advanced: true },
  },
  troops: {
    infantry: { counts: { "11": 1_000, "7": 50 } },
    lancer: { counts: { "12": 10, "8": 500 } },
    marksman: { counts: { "6": 90 } },
  },
};

describe("Bear Hunt calculator export", () => {
  const profile = bearCalcProfileOf(chief);

  it("writes the two keys that the import checks", () => {
    expect(profile.base_stats).toBeTypeOf("object");
    expect(profile.roster).toBeTypeOf("object");
    expect(JSON.parse(bearCalcFileText(profile))).toEqual(profile);
  });

  it("writes every stat as a fraction", () => {
    expect(Object.keys(profile.base_stats).sort()).toEqual(
      [
        "AllTroopsAttack",
        "AllTroopsLethality",
        "InfantryAttack",
        "InfantryLethality",
        "LancerAttack",
        "LancerLethality",
        "MarksmanAttack",
        "MarksmanLethality",
      ].sort(),
    );
    Object.values(profile.base_stats).forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(50);
    });
  });

  it("rounds every percent to 2 decimals", () => {
    const percents = [
      ...Object.values(profile.base_stats),
      profile.cave_lion_atk,
      profile.sabre_tooth_lethality,
      profile.chameleon_buff,
    ]
      .filter((value) => value !== undefined)
      .map((value) => value * 100);
    percents.forEach((percent) => {
      expect(Math.round(percent * 100) / 100).toBeCloseTo(percent, 9);
    });
  });

  it("leaves out what the chief does not track", () => {
    expect(profile.base_stats).not.toHaveProperty("TrapLevelBuff");
    expect(profile).not.toHaveProperty("rosarion_mode");
    expect(profile).not.toHaveProperty("minister_buff");
    expect(profile).not.toHaveProperty("deploy_capacity_buff");
  });

  it("maps the star, tier and exclusive weapon of an owned hero", () => {
    expect(profile.roster.Jeronimo).toEqual({
      star_level: "3.2*",
      widget_level: 4,
      active_starter: false,
      unlocked: true,
    });
    expect(profile.roster.Natalia.star_level).toBe("5*");
    expect(profile.roster.Natalia.widget_level).toBe(10);
  });

  it("marks a hero the chief does not own as locked", () => {
    const locked = Object.values(profile.roster).filter(
      (entry) => !entry.unlocked,
    );
    expect(locked.length).toBeGreaterThan(0);
  });

  it("reads the active skill of an unlocked pet and leaves out a locked one", () => {
    expect(profile.pets_active).toBe(true);
    expect(profile.cave_lion_atk).toBe(0.1);
    expect(profile.snow_ape_capacity).toBe(15_000);
    expect(profile.chameleon_buff).toBe(0);
    expect(profile.sabre_tooth_lethality).toBe(0);
    expect(bearCalcPetNames(profile)).toEqual(["Cave Lion", "Snow Ape"]);
  });

  it("uses the tier of the level before for a pet that is at an advance level and not advanced", () => {
    const notAdvanced = bearCalcProfileOf({
      ...chief,
      pets: { "snow-ape": { unlocked: true, level: 50, advanced: false } },
    });
    expect(notAdvanced.snow_ape_capacity).toBe(6_000);
    const advanced = bearCalcProfileOf({
      ...chief,
      pets: { "snow-ape": { unlocked: true, level: 50, advanced: true } },
    });
    expect(advanced.snow_ape_capacity).toBe(7_500);
  });

  it("turns pets off when none of the four is unlocked", () => {
    const bare = bearCalcProfileOf({ ...chief, pets: {} });
    expect(bare.pets_active).toBe(false);
    expect(bare.chameleon_buff).toBe(0);
    expect(bare.cave_lion_atk).toBe(0);
    expect(bare.sabre_tooth_lethality).toBe(0);
    expect(bare.snow_ape_capacity).toBe(0);
    expect(bearCalcPetNames(bare)).toEqual([]);
  });

  it("reads the Fire Crystal level of each troop type from its camp and caps the tier at 11", () => {
    expect(profile.inf_tier).toBe("FC6 T11");
    expect(profile.lan_tier).toBe("FC3 T11");
    expect(profile.mar_tier).toBe("FC0 T6");
  });

  it("leaves out the tier of a troop type with no troops", () => {
    const none = bearCalcProfileOf({ ...chief, troops: {} });
    expect(none).not.toHaveProperty("inf_tier");
  });
});

describe("Bear Hunt calculator options", () => {
  it("adds the Troop Capacity of each starter at its level to the Deployment Capacity", () => {
    const base = chiefBuffs(chief).categories.find(
      (category) =>
        category.statKey === "troops-deployment-capacity" &&
        category.unit === "flat",
    )!.total;
    const none = { infantry: null, lancer: null, marksman: null };
    const options = defaultBearCalcOptions(chief);

    expect(
      bearCalcProfileOf(chief, { ...options, starters: none }).base_squad_size,
    ).toBe(Math.round(base));
    expect(
      bearCalcProfileOf(chief, {
        ...options,
        starters: { ...none, infantry: "natalia" },
      }).base_squad_size,
    ).toBe(Math.round(base) + 13_470);
    expect(
      bearCalcProfileOf(chief, {
        ...options,
        starters: { ...none, infantry: "jeronimo" },
      }).base_squad_size,
    ).toBe(Math.round(base) + 65);
  });

  it("writes the minister buff and the capacity boost with the names of the calculator", () => {
    const profile = bearCalcProfileOf(chief, {
      ...defaultBearCalcOptions(chief),
      minister: "strategy-supreme",
      deployBoost: "20",
    });
    expect(profile.minister_buff).toBe(
      "Strategy (supreme) - attack, troop capacity",
    );
    expect(profile.deploy_capacity_buff).toBe("20%");
    expect(
      bearCalcProfileOf(chief, {
        ...defaultBearCalcOptions(chief),
        minister: "defense-regular",
      }).minister_buff,
    ).toBe("Defense (normal) - lethality");
    expect(
      bearCalcProfileOf(chief, {
        ...defaultBearCalcOptions(chief),
        deployBoost: "10",
      }).deploy_capacity_buff,
    ).toBe("10%");
  });

  it("picks the strongest owned hero of each class as the default starter", () => {
    const picks = defaultBearCalcOptions(chief).starters;
    expect(picks.infantry).toBe("natalia");
    expect(picks.marksman).toBeNull();
  });

  it("marks only the picked heroes as starters", () => {
    const profile = bearCalcProfileOf(chief, {
      ...defaultBearCalcOptions(chief),
      starters: { infantry: "jeronimo", lancer: null, marksman: null },
    });
    const starters = Object.entries(profile.roster)
      .filter(([, entry]) => entry.active_starter)
      .map(([name]) => name);
    expect(starters).toEqual(["Jeronimo"]);
  });

  it("does not mark a hero that the chief does not own", () => {
    const profile = bearCalcProfileOf(chief, {
      ...defaultBearCalcOptions(chief),
      starters: { infantry: "hector", lancer: null, marksman: null },
    });
    expect(bearCalcStarterCount(profile)).toBe(0);
  });
});

const piece = (enhancement: number, empowerment = 0): HeroGearPiece => ({
  quality: "mythic",
  enhancement,
  empowerment,
  forging: null,
});

const gearSet = (
  id: string,
  troopType: HeroGearSet["troopType"],
  pieces: Record<"goggles" | "gloves" | "belt" | "boots", HeroGearPiece>,
): HeroGearSet => ({ id, name: id, troopType, pieces });

const levelOnePercent = (slot: "goggles" | "boots") =>
  statEntry(slot, "infantry")!.levels[0].percentStat;

const withGear = (sets: HeroGearSet[]): Playthrough => ({
  ...chief,
  heroGear: { sets },
});

describe("Bear Hunt calculator gear stats", () => {
  const plain = gearSet("plain", "infantry", {
    goggles: piece(1),
    gloves: piece(1),
    belt: piece(1),
    boots: piece(1),
  });
  const empowered = gearSet("empowered", "infantry", {
    goggles: piece(100, 60),
    gloves: piece(100, 100),
    belt: piece(100, 100),
    boots: piece(100, 60),
  });

  it("adds the Lethality of the Goggles and the Boots only", () => {
    expect(gearStatsOf(plain).lethality).toBeCloseTo(
      levelOnePercent("goggles") + levelOnePercent("boots"),
    );
  });

  it("adds only the Expedition Attack milestones of the own troop type", () => {
    expect(gearStatsOf(plain).attack).toBe(0);
    expect(gearStatsOf(empowered).attack).toBe(150);
  });

  it("writes the picked set for each troop type as fractions", () => {
    const base = withGear([plain, empowered]);
    const saved = withBearExport(base, {
      gearSets: { infantry: "empowered", lancer: null },
    });
    const gear = bearCalcProfileOf(saved).gear_stats;
    expect(gear.InfantryAttack).toBe(1.5);
    expect(gear.InfantryLethality).toBe(
      Math.round(gearStatsOf(empowered).lethality * 100) / 10_000,
    );
    expect(gear.LancerAttack).toBe(0);
    expect(gear.LancerLethality).toBe(0);
    expect(Object.keys(gear).sort()).toEqual([
      "InfantryAttack",
      "InfantryLethality",
      "LancerAttack",
      "LancerLethality",
      "MarksmanAttack",
      "MarksmanLethality",
    ]);
  });

  it("starts with the set the starter hero wears, else the strongest set", () => {
    const worn = { ...plain, id: "worn", heroId: "natalia" };
    const strong = withGear([{ ...empowered, heroId: undefined }, worn]);
    expect(bearCalcOptionsOf(strong).gearSets.infantry).toBe("worn");
    const noWearer = withGear([plain, empowered]);
    expect(bearCalcOptionsOf(noWearer).gearSets.infantry).toBe("empowered");
  });

  it("writes zero when the chief has no gear sets", () => {
    const gear = bearCalcProfileOf(chief).gear_stats;
    expect(Object.values(gear).every((value) => value === 0)).toBe(true);
  });

  it("reads a set that was deleted as the default", () => {
    const stale = withBearExport(withGear([plain]), {
      gearSets: { infantry: "gone" },
    });
    expect(bearCalcOptionsOf(stale).gearSets.infantry).toBe("plain");
  });
});

describe("Bear Hunt calculator saved picks", () => {
  it("reads the defaults when nothing is saved", () => {
    expect(bearCalcOptionsOf(chief)).toEqual(defaultBearCalcOptions(chief));
  });

  it("reads what the chief saved", () => {
    const saved = withBearExport(chief, {
      minister: "defense-supreme",
      deployBoost: "10",
      starters: { infantry: "jeronimo", lancer: null },
    });
    const options = bearCalcOptionsOf(saved);
    expect(options.minister).toBe("defense-supreme");
    expect(options.deployBoost).toBe("10");
    expect(options.starters.infantry).toBe("jeronimo");
    expect(options.starters.lancer).toBeNull();
    expect(bearCalcProfileOf(saved).minister_buff).toBe(
      "Defense (supreme) - lethality",
    );
  });

  it("keeps the other starters when one changes", () => {
    const first = withBearExport(chief, { starters: { infantry: "jeronimo" } });
    const second = withBearExport(first, { starters: { lancer: null } });
    expect(second.bearExport?.starters).toEqual({
      infantry: "jeronimo",
      lancer: null,
    });
  });

  it("reads a pick that no longer holds as the default", () => {
    const stale = withBearExport(chief, {
      minister: "unknown",
      deployBoost: "99",
      starters: { infantry: "hector" },
    });
    expect(bearCalcOptionsOf(stale)).toEqual(defaultBearCalcOptions(chief));
  });
});

describe("Bear Hunt calculator labels", () => {
  it("writes a star level without a tier when the tier is 0", () => {
    expect(starLevelOf(4, 0)).toBe("4*");
    expect(starLevelOf(0, 3)).toBe("0.3*");
  });

  it("ignores the Fire Crystal level below tier 10", () => {
    expect(tierLabelOf(9, 8)).toBe("FC0 T9");
    expect(tierLabelOf(10, 8)).toBe("FC8 T10");
  });
});
