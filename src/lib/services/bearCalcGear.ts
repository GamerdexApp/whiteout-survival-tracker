import type { HeroGearSet, Playthrough, TroopId } from "@/types/app";
import {
  findGearSet,
  gearSetsOf,
  milestonesReached,
  pieceStats,
  setPower,
  slotIds,
} from "./heroGear";

/** A hero or a gear set id for each troop type, or null for none. */
export type TroopPicks = Record<TroopId, string | null>;

export interface GearStats {
  /** The Lethality percent of the set. */
  lethality: number;
  /** The Attack percent that the empowerment milestones of the set give in an Expedition. */
  attack: number;
}

const LETHALITY_STAT = "Lethality";
const EXPEDITION_EVENT = "Expedition";
const ATTACK_MILESTONE =
  /^(Infantry|Lancer|Marksman) Attack \+(\d+(?:\.\d+)?)%$/;

export const gearSetsOfType = (chief: Playthrough, troopId: TroopId) =>
  gearSetsOf(chief).filter((set) => set.troopType === troopId);

/**
 * Goggles and Boots give Lethality. The Attack that counts for troops comes from the Expedition
 * milestones of Attack that the pieces reached. Their flat Attack belongs to the hero and is left out.
 */
export const gearStatsOf = (set: HeroGearSet): GearStats => {
  const lethality = slotIds.reduce((sum, slot) => {
    const stats = pieceStats(set.troopType, slot, set.pieces[slot]);
    return stats?.percentStatName === LETHALITY_STAT
      ? sum + stats.percentStat
      : sum;
  }, 0);
  const attack = slotIds
    .flatMap((slot) => milestonesReached(set.troopType, slot, set.pieces[slot]))
    .filter((milestone) => milestone.event === EXPEDITION_EVENT)
    .reduce((sum, milestone) => {
      const match = ATTACK_MILESTONE.exec(milestone.stat);
      return match && match[1].toLowerCase() === set.troopType
        ? sum + Number(match[2])
        : sum;
    }, 0);
  return { lethality, attack };
};

/** The set that the picked starter wears, or else the set with the most power. */
export const defaultGearSetsOf = (
  chief: Playthrough,
  starters: TroopPicks,
): TroopPicks =>
  Object.fromEntries(
    (Object.keys(starters) as TroopId[]).map((troopId) => {
      const sets = gearSetsOfType(chief, troopId);
      const worn = sets.find(
        (set) => set.heroId !== undefined && set.heroId === starters[troopId],
      );
      const strongest = [...sets].sort((a, b) => setPower(b) - setPower(a))[0];
      return [troopId, (worn ?? strongest)?.id ?? null];
    }),
  ) as TroopPicks;

export const pickedGearSet = (
  chief: Playthrough,
  picks: TroopPicks,
  troopId: TroopId,
) => {
  const id = picks[troopId];
  return id === null ? undefined : findGearSet(chief, id);
};
