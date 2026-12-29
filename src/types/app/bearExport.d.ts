import type { TroopId } from "./troops";

/**
 * What the chief picked on the Bear Hunt export tab. A null starter means no hero for that troop
 * type, and a missing starter means the default pick.
 */
export interface BearExportState {
  starters?: Partial<Record<TroopId, string | null>>;
  gearSets?: Partial<Record<TroopId, string | null>>;
  minister?: string;
  deployBoost?: string;
}
