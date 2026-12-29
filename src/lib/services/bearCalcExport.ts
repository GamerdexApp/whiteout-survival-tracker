import type { BearExportState, Playthrough, TroopId } from "@/types/app";
import { findPet } from "@/data/game/pets";
import { campFireCrystalLevel } from "@/data/game/troops";
import {
  defaultGearSetsOf,
  gearSetsOfType,
  gearStatsOf,
  pickedGearSet,
} from "./bearCalcGear";
import type { TroopPicks } from "./bearCalcGear";
import { chiefBuffs } from "./bonuses";
import {
  baseDeploymentCapacityOf,
  ursasBaneCapacityOf,
} from "./deploymentCapacity";
import { buildHeroViews, starPosition } from "./heroes";
import type { HeroView } from "./heroes";
import { buildPetView, skillValueOf } from "./pets";
import { campLabelOf, countOf, TROOP_IDS } from "./troops";

/** The highest troop tier that the Bear Hunt calculator knows. */
const MAX_CALCULATOR_TIER = 11;
const FIRST_FIRE_CRYSTAL_TIER = 10;
const MAX_WIDGET_LEVEL = 10;
const MAX_TIER_COUNT = 12;

const CLASS_NAMES: Record<TroopId, string> = {
  infantry: "Infantry",
  lancer: "Lancer",
  marksman: "Marksman",
};

const TIER_KEYS: Record<TroopId, string> = {
  infantry: "inf_tier",
  lancer: "lan_tier",
  marksman: "mar_tier",
};

/** The pets whose active skill the calculator reads, and the profile key that each one fills. */
const PET_SKILLS = {
  "frostscale-chameleon": "chameleon_buff",
  "saber-tooth-tiger": "sabre_tooth_lethality",
  "cave-lion": "cave_lion_atk",
  "snow-ape": "snow_ape_capacity",
} as const;

type PetSkillKey = (typeof PET_SKILLS)[keyof typeof PET_SKILLS];

interface RosterEntry {
  star_level: string;
  widget_level: number;
  active_starter: boolean;
  unlocked: boolean;
}

/**
 * The file that the import button of the Bear Hunt calculator reads. A key that the chief does not
 * track is left out, so the calculator keeps its own default for it.
 */
export type BearCalcProfile = {
  base_stats: Record<string, number>;
  gear_stats: Record<string, number>;
  base_squad_size?: number;
  minister_buff?: string;
  deploy_capacity_buff?: string;
  pets_active: boolean;
  roster: Record<string, RosterEntry>;
} & Record<PetSkillKey, number> &
  Partial<Record<"inf_tier" | "lan_tier" | "mar_tier", string>>;

/** The minister buffs and the capacity boosts that the calculator offers, with its own names. */
export const MINISTERS = [
  "defense-regular",
  "defense-supreme",
  "strategy-regular",
  "strategy-supreme",
] as const;

export type MinisterChoice = "none" | (typeof MINISTERS)[number];

export const MINISTER_POSTS: Record<
  Exclude<MinisterChoice, "none">,
  { appointmentId: string; supreme: boolean }
> = {
  "defense-regular": { appointmentId: "minister-of-defense", supreme: false },
  "defense-supreme": { appointmentId: "minister-of-defense", supreme: true },
  "strategy-regular": { appointmentId: "minister-of-strategy", supreme: false },
  "strategy-supreme": { appointmentId: "minister-of-strategy", supreme: true },
};

const MINISTER_BUFF_KEYS: Record<Exclude<MinisterChoice, "none">, string> = {
  "defense-regular": "Defense (normal) - lethality",
  "defense-supreme": "Defense (supreme) - lethality",
  "strategy-regular": "Strategy (normal) - attack, troop capacity",
  "strategy-supreme": "Strategy (supreme) - attack, troop capacity",
};

export const DEPLOY_BOOSTS = [
  { id: "10", itemId: "deployment-capacity-boost-i-2hrs", key: "10%" },
  { id: "20", itemId: "deployment-capacity-boost-ii-12hrs", key: "20%" },
] as const;

export type DeployBoostChoice = "none" | (typeof DEPLOY_BOOSTS)[number]["id"];

const DEPLOY_BOOST_KEYS = Object.fromEntries(
  DEPLOY_BOOSTS.map((boost) => [boost.id, boost.key]),
) as Record<Exclude<DeployBoostChoice, "none">, string>;

/** What the chief page does not save. The export tab asks for it each time. */
export interface BearCalcOptions {
  minister: MinisterChoice;
  deployBoost: DeployBoostChoice;
  starters: StarterPicks;
  gearSets: TroopPicks;
}

/** The hero id that leads each troop type, or null for none. */
export type StarterPicks = TroopPicks;

const HERO_CLASS_OF: Record<TroopId, string> = {
  infantry: "Infantry",
  lancer: "Lancer",
  marksman: "Marksman",
};

export const ownedHeroesOfType = (chief: Playthrough, troopId: TroopId) =>
  buildHeroViews(chief).filter(
    (view) => view.owned && view.hero.class === HERO_CLASS_OF[troopId],
  );

const strength = (view: HeroView) =>
  starPosition(view.stars) * 1_000 + view.level;

/** The owned hero of each class with the most stars, then the highest level. */
export const defaultStartersOf = (chief: Playthrough): StarterPicks =>
  Object.fromEntries(
    TROOP_IDS.map((troopId) => [
      troopId,
      ownedHeroesOfType(chief, troopId).sort(
        (a, b) => strength(b) - strength(a),
      )[0]?.hero.id ?? null,
    ]),
  ) as StarterPicks;

export const defaultBearCalcOptions = (
  chief: Playthrough,
): BearCalcOptions => ({
  minister: "none",
  deployBoost: "none",
  starters: defaultStartersOf(chief),
  gearSets: defaultGearSetsOf(chief, defaultStartersOf(chief)),
});

const isMinister = (
  value: string | undefined,
): value is Exclude<MinisterChoice, "none"> =>
  MINISTERS.some((minister) => minister === value);

const isDeployBoost = (
  value: string | undefined,
): value is Exclude<DeployBoostChoice, "none"> =>
  DEPLOY_BOOSTS.some((boost) => boost.id === value);

/**
 * The saved picks of the chief. A pick that no longer holds, such as a hero that the chief does
 * not own, reads as the default.
 */
export const bearCalcOptionsOf = (chief: Playthrough): BearCalcOptions => {
  const saved = chief.bearExport;
  const defaults = defaultBearCalcOptions(chief);
  const starters = Object.fromEntries(
    TROOP_IDS.map((troopId) => {
      const picked = saved?.starters?.[troopId];
      const kept =
        picked === null ||
        ownedHeroesOfType(chief, troopId).some(
          (view) => view.hero.id === picked,
        );
      return [
        troopId,
        kept && picked !== undefined ? picked : defaults.starters[troopId],
      ];
    }),
  ) as StarterPicks;
  const gearDefaults = defaultGearSetsOf(chief, starters);
  return {
    minister: isMinister(saved?.minister) ? saved.minister : defaults.minister,
    deployBoost: isDeployBoost(saved?.deployBoost)
      ? saved.deployBoost
      : defaults.deployBoost,
    starters,
    gearSets: Object.fromEntries(
      TROOP_IDS.map((troopId) => {
        const picked = saved?.gearSets?.[troopId];
        const kept =
          picked === null ||
          gearSetsOfType(chief, troopId).some((set) => set.id === picked);
        return [
          troopId,
          kept && picked !== undefined ? picked : gearDefaults[troopId],
        ];
      }),
    ) as TroopPicks,
  };
};

export const withBearExport = (
  chief: Playthrough,
  change: BearExportState,
): Playthrough => ({
  ...chief,
  bearExport: {
    ...chief.bearExport,
    ...change,
    ...(change.starters
      ? { starters: { ...chief.bearExport?.starters, ...change.starters } }
      : {}),
    ...(change.gearSets
      ? { gearSets: { ...chief.bearExport?.gearSets, ...change.gearSets } }
      : {}),
  },
});

const pickedStarterViews = (chief: Playthrough, starters: StarterPicks) => {
  const ids = Object.values(starters);
  return buildHeroViews(chief).filter(
    (view) => view.owned && ids.includes(view.hero.id),
  );
};

/** The Troop Capacity that a hero gives at its level. */
export const heroTroopCapacityOf = (view: HeroView) =>
  view.hero.levels[view.level - 1]?.troopCapacity ?? 0;

const fraction = (percent: number) => Math.round(percent * 100) / 10_000;

type BuffCategories = ReturnType<typeof chiefBuffs>["categories"];

const totalOf = (
  categories: BuffCategories,
  statKey: string,
  unit: "percent" | "flat",
) =>
  categories.find(
    (category) => category.statKey === statKey && category.unit === unit,
  )?.total ?? 0;

const baseStatsOf = (categories: BuffCategories) => {
  const percentOf = (statKey: string) =>
    fraction(totalOf(categories, statKey, "percent"));
  const stats: Record<string, number> = {
    AllTroopsLethality: percentOf("troops-lethality"),
    AllTroopsAttack: percentOf("troops-attack"),
  };
  TROOP_IDS.forEach((troopId) => {
    const name = CLASS_NAMES[troopId];
    stats[`${name}Lethality`] = percentOf(`${troopId}-lethality`);
    stats[`${name}Attack`] = percentOf(`${troopId}-attack`);
  });
  return stats;
};

export const starLevelOf = (star: number, tier: number) =>
  tier > 0 ? `${star}.${tier}*` : `${star}*`;

const rosterOf = (chief: Playthrough, starterIds: Set<string>) =>
  Object.fromEntries(
    buildHeroViews(chief).map((view): [string, RosterEntry] => [
      view.hero.name,
      {
        star_level: starLevelOf(view.stars.star, view.stars.tier),
        widget_level: Math.min(MAX_WIDGET_LEVEL, view.weapon),
        active_starter: starterIds.has(view.hero.id),
        unlocked: view.owned,
      },
    ]),
  );

/**
 * A pet that the chief has not unlocked writes 0. A key that is missing would let the calculator
 * use its own default, which is not 0.
 */
const petSkillValuesOf = (chief: Playthrough) =>
  Object.entries(PET_SKILLS).map(([petId, key]) => {
    const pet = findPet(petId);
    const view = pet ? buildPetView(chief, pet) : undefined;
    if (!pet || !view?.unlocked) return [key, 0] as const;
    const value = skillValueOf(view);
    return [
      key,
      key === "snow_ape_capacity" ? value : fraction(value),
    ] as const;
  });

export const highestTierOf = (chief: Playthrough, troopId: TroopId) =>
  Array.from({ length: MAX_TIER_COUNT }, (_, index) => index + 1)
    .filter((tier) => countOf(chief, troopId, tier) > 0)
    .at(-1);

export const tierLabelOf = (tier: number, fireCrystalLevel: number) =>
  tier >= FIRST_FIRE_CRYSTAL_TIER
    ? `FC${fireCrystalLevel} T${Math.min(tier, MAX_CALCULATOR_TIER)}`
    : `FC0 T${tier}`;

const fireCrystalLevelOf = (chief: Playthrough, troopId: TroopId) => {
  const label = campLabelOf(chief, troopId);
  return label ? campFireCrystalLevel(label) : 0;
};

const tiersOf = (chief: Playthrough) =>
  Object.fromEntries(
    TROOP_IDS.flatMap((troopId) => {
      const tier = highestTierOf(chief, troopId);
      return tier === undefined
        ? []
        : [
            [
              TIER_KEYS[troopId],
              tierLabelOf(tier, fireCrystalLevelOf(chief, troopId)),
            ],
          ];
    }),
  );

const gearStatsFor = (chief: Playthrough, picks: TroopPicks) => {
  const stats: Record<string, number> = {};
  TROOP_IDS.forEach((troopId) => {
    const set = pickedGearSet(chief, picks, troopId);
    const gear = set ? gearStatsOf(set) : { lethality: 0, attack: 0 };
    const name = CLASS_NAMES[troopId];
    stats[`${name}Lethality`] = fraction(gear.lethality);
    stats[`${name}Attack`] = fraction(gear.attack);
  });
  return stats;
};

export const bearCalcProfileOf = (
  chief: Playthrough,
  options: BearCalcOptions = bearCalcOptionsOf(chief),
): BearCalcProfile => {
  const petSkills = petSkillValuesOf(chief);
  const categories = chiefBuffs(chief).categories;
  const starterViews = pickedStarterViews(chief, options.starters);
  const squadSize = Math.round(
    baseDeploymentCapacityOf(chief) +
      ursasBaneCapacityOf(chief) +
      starterViews.reduce((sum, view) => sum + heroTroopCapacityOf(view), 0),
  );
  return {
    base_stats: baseStatsOf(categories),
    gear_stats: gearStatsFor(chief, options.gearSets),
    ...(squadSize > 0 ? { base_squad_size: squadSize } : {}),
    ...(options.minister === "none"
      ? {}
      : { minister_buff: MINISTER_BUFF_KEYS[options.minister] }),
    ...(options.deployBoost === "none"
      ? {}
      : { deploy_capacity_buff: DEPLOY_BOOST_KEYS[options.deployBoost] }),
    pets_active: petSkills.some(([, value]) => value > 0),
    ...(Object.fromEntries(petSkills) as Record<PetSkillKey, number>),
    ...tiersOf(chief),
    roster: rosterOf(chief, new Set(starterViews.map((view) => view.hero.id))),
  };
};

export const bearCalcFileText = (profile: BearCalcProfile) =>
  JSON.stringify(profile, null, 2);

export const bearCalcFileName = "user_profile.json";

export const bearCalcStarterCount = (profile: BearCalcProfile) =>
  Object.values(profile.roster).filter((entry) => entry.active_starter).length;

export const bearCalcHeroCount = (profile: BearCalcProfile) =>
  Object.values(profile.roster).filter((entry) => entry.unlocked).length;

export const bearCalcPetNames = (profile: BearCalcProfile) =>
  Object.entries(PET_SKILLS).flatMap(([petId, key]) =>
    profile[key] ? [findPet(petId)?.name ?? petId] : [],
  );

export const downloadBearCalcFile = (profile: BearCalcProfile) => {
  const blob = new Blob([bearCalcFileText(profile)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = bearCalcFileName;
  link.click();
  URL.revokeObjectURL(url);
  return bearCalcFileName;
};
