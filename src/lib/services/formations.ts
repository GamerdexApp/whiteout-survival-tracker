import type {
  FormationEventId,
  FormationInputMode,
  FormationPlanState,
  FormationState,
  Playthrough,
  TroopId,
} from "@/types/app";
import { MAX_TIER, MIN_TIER } from "@/data/game/troops";
import {
  DEPLOY_BOOSTS,
  heroTroopCapacityOf,
  ownedHeroesOfType,
} from "./bearCalcExport";
import type { DeployBoostChoice } from "./bearCalcExport";
import {
  baseDeploymentCapacityOf,
  snowApeCapacityOf,
  ursasBaneCapacityOf,
} from "./deploymentCapacity";
import { buildHeroViews } from "./heroes";
import { countOf, MAX_TROOPS, TROOP_IDS } from "./troops";

export const FORMATION_COUNT = 7;
export const FORMATION_EVENTS: readonly FormationEventId[] = [
  "bearTrap",
  "crazyJoe",
];

/** Only Bear Trap reads the Deployment Capacity of the Cyrille skill Ursa's Bane. */
const EXPERT_EVENTS: readonly FormationEventId[] = ["bearTrap"];

export const MAX_PERCENT = 100;
export const MAX_JOINER_LIMIT = 9_999_999;

/** Crazy Joe sends fixed troop counts. Bear Trap splits the squad by shares. */
export const defaultInputModeOf = (
  eventId: FormationEventId,
): FormationInputMode => (eventId === "crazyJoe" ? "quantity" : "percent");

/** The first march is the Rally Lead. The others join it. */
export const isJoiner = (index: number) => index > 0;

/** The first Crazy Joe formation is the Rally. It holds the home heroes and no troops. */
export const isHeroesOnly = (eventId: FormationEventId, index: number) =>
  eventId === "crazyJoe" && index === 0;

/** The order in which a fill sends troops out. */
const FILL_ORDER: readonly TroopId[] = ["infantry", "lancer", "marksman"];

const eachTroop = <Value>(read: (troopId: TroopId) => Value) =>
  Object.fromEntries(
    TROOP_IDS.map((troopId) => [troopId, read(troopId)]),
  ) as Record<TroopId, Value>;

const wholeBetween = (value: unknown, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.floor(value)))
    : min;

export interface FormationView {
  index: number;
  /** True when the march holds heroes and no troops. */
  heroesOnly: boolean;
  /** The saved name, or null when the march uses its numbered default. */
  name: string | null;
  heroes: Record<TroopId, string | null>;
  percents: Record<TroopId, number>;
  percentTotal: number;
  /** The troop counts that the chief typed. They count only in the quantity mode. */
  quantities: Record<TroopId, number>;
  /** The troops of all types that the march needs. */
  troopTotal: number;
  /** True in the quantity mode when the troops are more than the squad size. */
  overSquad: boolean;
  squadSize: number;
  /** True when the joiner limit made the squad smaller. */
  limited: boolean;
  /** The troops that the march needs of each type. */
  troops: Record<TroopId, number>;
}

export interface TroopNeed {
  needed: number;
  owned: number;
  /** Owned minus needed. A negative value is a shortage. */
  balance: number;
}

export interface FormationPlanView {
  eventId: FormationEventId;
  inputMode: FormationInputMode;
  gemBoost: DeployBoostChoice;
  petBoost: boolean;
  minTier: number;
  /** The squad size limit of the joiner marches. 0 means no limit. */
  joinerLimit: number;
  formations: FormationView[];
  needs: Record<TroopId, TroopNeed>;
  /** True when every troop type has enough troops for all marches. */
  enough: boolean;
  /** The flat capacity that every march gets before heroes, the pet and the boost. */
  baseCapacity: number;
  snowApe: number;
}

const planStateOf = (chief: Playthrough, eventId: FormationEventId) =>
  chief.formations?.[eventId] ?? {};

const gemBoostOf = (state: FormationPlanState): DeployBoostChoice =>
  DEPLOY_BOOSTS.find((boost) => boost.id === state.gemBoost)?.id ?? "none";

const boostMultiplier = (boost: DeployBoostChoice) =>
  1 + (boost === "none" ? 0 : Number(boost) / 100);

const heroIdOf = (
  chief: Playthrough,
  troopId: TroopId,
  saved: string | null | undefined,
) =>
  saved &&
  ownedHeroesOfType(chief, troopId).some((view) => view.hero.id === saved)
    ? saved
    : null;

/** The Deployment Capacity of one march, with the heroes, the optional pet and the gem boost. */
export const squadSizeOf = (
  chief: Playthrough,
  eventId: FormationEventId,
  heroes: Record<TroopId, string | null>,
  options: { gemBoost: DeployBoostChoice; petBoost: boolean },
) => {
  const heroCapacity = buildHeroViews(chief)
    .filter(
      (view) => view.owned && Object.values(heroes).includes(view.hero.id),
    )
    .reduce((sum, view) => sum + heroTroopCapacityOf(view), 0);
  const expert = EXPERT_EVENTS.includes(eventId)
    ? ursasBaneCapacityOf(chief)
    : 0;
  const pet = options.petBoost ? snowApeCapacityOf(chief) : 0;
  return Math.round(
    (baseDeploymentCapacityOf(chief) + expert + heroCapacity + pet) *
      boostMultiplier(options.gemBoost),
  );
};

/** The troops of the type at the tier and above. */
export const ownedTroopsOf = (
  chief: Playthrough,
  troopId: TroopId,
  minTier: number,
) => {
  let total = 0;
  for (let tier = minTier; tier <= MAX_TIER; tier++)
    total += countOf(chief, troopId, tier);
  return total;
};

export const buildFormationPlan = (
  chief: Playthrough,
  eventId: FormationEventId,
): FormationPlanView => {
  const state = planStateOf(chief, eventId);
  const gemBoost = gemBoostOf(state);
  const petBoost = state.petBoost === true;
  const inputMode =
    state.inputMode === "percent" || state.inputMode === "quantity"
      ? state.inputMode
      : defaultInputModeOf(eventId);
  const minTier = wholeBetween(state.minTier ?? MIN_TIER, MIN_TIER, MAX_TIER);
  const joinerLimit =
    eventId === "bearTrap"
      ? wholeBetween(state.joinerLimit, 0, MAX_JOINER_LIMIT)
      : 0;

  const formations = Array.from({ length: FORMATION_COUNT }, (_, index) => {
    const saved: FormationState = state.formations?.[index] ?? {};
    const heroes = eachTroop((troopId) =>
      heroIdOf(chief, troopId, saved.heroes?.[troopId]),
    );
    const heroesOnly = isHeroesOnly(eventId, index);
    const percents = eachTroop((troopId) =>
      heroesOnly ? 0 : wholeBetween(saved.percents?.[troopId], 0, MAX_PERCENT),
    );
    const fullSize = heroesOnly
      ? 0
      : squadSizeOf(chief, eventId, heroes, { gemBoost, petBoost });
    const limited =
      isJoiner(index) && joinerLimit > 0 && fullSize > joinerLimit;
    const squadSize = limited ? joinerLimit : fullSize;
    const quantities = eachTroop((troopId) =>
      heroesOnly ? 0 : wholeBetween(saved.quantities?.[troopId], 0, MAX_TROOPS),
    );
    const troops = eachTroop((troopId) =>
      inputMode === "quantity"
        ? quantities[troopId]
        : Math.round((squadSize * percents[troopId]) / MAX_PERCENT),
    );
    const troopTotal = TROOP_IDS.reduce(
      (sum, troopId) => sum + troops[troopId],
      0,
    );
    return {
      index,
      heroesOnly,
      name: saved.name || null,
      heroes,
      percents,
      percentTotal: TROOP_IDS.reduce(
        (sum, troopId) => sum + percents[troopId],
        0,
      ),
      quantities,
      squadSize,
      limited,
      troops,
      troopTotal,
      overSquad: inputMode === "quantity" && troopTotal > squadSize,
    };
  });

  const needs = eachTroop((troopId) => {
    const needed = formations.reduce(
      (sum, item) => sum + item.troops[troopId],
      0,
    );
    const owned = ownedTroopsOf(chief, troopId, minTier);
    return { needed, owned, balance: owned - needed };
  });

  return {
    eventId,
    inputMode,
    gemBoost,
    petBoost,
    minTier,
    joinerLimit,
    formations,
    needs,
    enough: TROOP_IDS.every((troopId) => needs[troopId].balance >= 0),
    baseCapacity: baseDeploymentCapacityOf(chief),
    snowApe: snowApeCapacityOf(chief),
  };
};

const withPlan = (
  chief: Playthrough,
  eventId: FormationEventId,
  change: (plan: FormationPlanState) => FormationPlanState,
): Playthrough => ({
  ...chief,
  formations: {
    ...chief.formations,
    [eventId]: change(planStateOf(chief, eventId)),
  },
});

const withFormation = (
  chief: Playthrough,
  eventId: FormationEventId,
  index: number,
  change: (formation: FormationState) => FormationState,
) =>
  withPlan(chief, eventId, (plan) => {
    const formations = Array.from(
      { length: FORMATION_COUNT },
      (_, position) => plan.formations?.[position] ?? {},
    );
    formations[index] = change(formations[index]);
    return { ...plan, formations };
  });

export const withFormationName = (
  chief: Playthrough,
  eventId: FormationEventId,
  index: number,
  name: string,
) => withFormation(chief, eventId, index, (item) => ({ ...item, name }));

export const withFormationHero = (
  chief: Playthrough,
  eventId: FormationEventId,
  index: number,
  troopId: TroopId,
  heroId: string | null,
) =>
  withFormation(chief, eventId, index, (item) => ({
    ...item,
    heroes: { ...item.heroes, [troopId]: heroId },
  }));

export const withFormationPercent = (
  chief: Playthrough,
  eventId: FormationEventId,
  index: number,
  troopId: TroopId,
  percent: number,
) =>
  withFormation(chief, eventId, index, (item) => ({
    ...item,
    percents: {
      ...item.percents,
      [troopId]: wholeBetween(percent, 0, MAX_PERCENT),
    },
  }));

export const withFormationQuantity = (
  chief: Playthrough,
  eventId: FormationEventId,
  index: number,
  troopId: TroopId,
  quantity: number,
) =>
  withFormation(chief, eventId, index, (item) => ({
    ...item,
    quantities: {
      ...item.quantities,
      [troopId]: wholeBetween(quantity, 0, MAX_TROOPS),
    },
  }));

export const withFormationOptions = (
  chief: Playthrough,
  eventId: FormationEventId,
  change: Pick<
    FormationPlanState,
    "gemBoost" | "petBoost" | "minTier" | "joinerLimit" | "inputMode"
  >,
) => withPlan(chief, eventId, (plan) => ({ ...plan, ...change }));

/** Whole percents that add up to 100 when the parts fill the whole, by the largest remainder. */
const percentsOfParts = (
  parts: Record<TroopId, number>,
  whole: number,
): Record<TroopId, number> => {
  const exact = eachTroop((troopId) => (parts[troopId] / whole) * MAX_PERCENT);
  const covered = FILL_ORDER.reduce((sum, troopId) => sum + parts[troopId], 0);
  if (covered < whole)
    return eachTroop((troopId) => Math.round(exact[troopId]));
  const percents = eachTroop((troopId) => Math.floor(exact[troopId]));
  const missing =
    MAX_PERCENT -
    FILL_ORDER.reduce((sum, troopId) => sum + percents[troopId], 0);
  [...FILL_ORDER]
    .sort((a, b) => exact[b] - percents[b] - (exact[a] - percents[a]))
    .slice(0, missing)
    .forEach((troopId) => {
      percents[troopId] += 1;
    });
  return percents;
};

/**
 * Shares the troops out evenly over the rooms, never past a room. Troops that do not divide
 * evenly go to the first rooms that are still open.
 */
const spreadEvenly = (troops: number, rooms: number[]) => {
  const given = rooms.map(() => 0);
  let left = troops;
  for (;;) {
    const open = rooms.flatMap((room, index) =>
      room - given[index] > 0 ? [index] : [],
    );
    if (left <= 0 || open.length === 0) return given;
    const each = Math.floor(left / open.length);
    const evenShare = each > 0;
    open.slice(0, evenShare ? open.length : left).forEach((index) => {
      const gift = Math.min(evenShare ? each : 1, rooms[index] - given[index]);
      given[index] += gift;
      left -= gift;
    });
  }
};

/**
 * Sets the troops of every march that holds troops. Each troop type is spread evenly over the
 * marches, up to their squad sizes. Infantry go first, then Lancers into the room that is left,
 * then Marksmen into what remains. The quantity mode gets the exact counts. The percent mode gets
 * whole percents, so a march can differ from the exact count by under one percent.
 */
export const withFilledTroops = (
  chief: Playthrough,
  eventId: FormationEventId,
): Playthrough => {
  const plan = buildFormationPlan(chief, eventId);
  const marches = plan.formations.filter(
    (formation) => !formation.heroesOnly && formation.squadSize > 0,
  );
  const rooms = marches.map((formation) => formation.squadSize);
  const parts = marches.map(() => eachTroop(() => 0));
  FILL_ORDER.forEach((troopId) => {
    const given = spreadEvenly(plan.needs[troopId].owned, rooms);
    given.forEach((troops, position) => {
      parts[position][troopId] = troops;
      rooms[position] -= troops;
    });
  });
  if (plan.inputMode === "quantity") {
    return marches.reduce(
      (current, formation, position) =>
        FILL_ORDER.reduce(
          (next, troopId) =>
            withFormationQuantity(
              next,
              eventId,
              formation.index,
              troopId,
              parts[position][troopId],
            ),
          current,
        ),
      chief,
    );
  }
  return marches.reduce((current, formation, position) => {
    const percents = percentsOfParts(parts[position], formation.squadSize);
    return FILL_ORDER.reduce(
      (next, troopId) =>
        withFormationPercent(
          next,
          eventId,
          formation.index,
          troopId,
          percents[troopId],
        ),
      current,
    );
  }, chief);
};
