import {
  eventRankingTables,
  events,
  SVS_BATTLE_DAY_ID,
} from "whiteout-survival-data";
import type { GameEvent } from "whiteout-survival-data";
import type { CoreEventId } from "@/types/app";

export { SVS_BATTLE_DAY_ID };

export const CORE_EVENT_IDS: CoreEventId[] = [
  "svs",
  "showdown",
  "king",
  "hall",
];

export const gameEventIdOf: Record<CoreEventId, string> = {
  svs: "svs-state-of-power",
  showdown: "alliance-showdown",
  king: "king-of-icefield",
  hall: "hall-of-chief",
};

export const gameEventOf = (id: CoreEventId): GameEvent =>
  events().find(gameEventIdOf[id]) as GameEvent;

export const rankingTablesOf = (id: CoreEventId) =>
  eventRankingTables(gameEventOf(id));

/** The Expert ids and skill names that give a point bonus. */
export const VALERIA_ID = "valeria";
export const VALERIA_SKILL = "Well Prepared";
export const BALDUR_ID = "baldur";
export const BALDUR_SKILL = "Dawn Hymn";

/** The Hall of Chief season shown until the account setting exists. */
export const DEFAULT_HALL_SEASON = 1;

export const MS_PER_DAY = 86_400_000;

/**
 * The State of Power row that pays for one item, such as Charm Guide or Hardened Alloy. The
 * package gives these rows to the Chief Gear and Chief Charm materials.
 */
export const svsRowOfItem = (itemId: string) => {
  const row = gameEventOf("svs")
    .days?.flatMap((day) => day.scoring)
    .find((scoring) => scoring.itemId === itemId);
  if (!row) throw new Error(`State of Power has no scoring row for ${itemId}`);
  return row;
};
