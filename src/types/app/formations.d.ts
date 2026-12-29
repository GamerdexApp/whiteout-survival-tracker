import type { TroopId } from "./troops";

export type FormationEventId = "bearTrap" | "crazyJoe";

/** How a plan sets the troops of a march: as a share of the squad or as a troop count. */
export type FormationInputMode = "percent" | "quantity";

/**
 * One march of a formation plan. A missing name reads as the numbered default, a missing hero as
 * none, and a missing percent as 0.
 */
export interface FormationState {
  name?: string;
  heroes?: Partial<Record<TroopId, string | null>>;
  percents?: Partial<Record<TroopId, number>>;
  quantities?: Partial<Record<TroopId, number>>;
}

export interface FormationPlanState {
  /** The marches by position. A missing entry is an empty march. */
  formations?: FormationState[];
  /** The percent of the Deployment Capacity Boost item, "10" or "20". A missing value means no gem boost. */
  gemBoost?: string;
  /** A missing value reads as the default of the event. */
  inputMode?: FormationInputMode;
  petBoost?: boolean;
  /** The most troops a joiner march takes in Bear Trap. A missing value or 0 means no limit. */
  joinerLimit?: number;
  /** The lowest troop tier that counts as owned for this plan. */
  minTier?: number;
}

export type FormationsState = Partial<
  Record<FormationEventId, FormationPlanState>
>;
