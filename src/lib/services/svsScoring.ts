import type { CoreEventImport, EventUsage, Playthrough } from "@/types/app";
import { exportSpecOf as charmExportSpecOf } from "./chiefCharmExport";
import { initialGoalMap, itemsOf, runItemPlan } from "./chiefGear";
import type { LadderKind } from "./chiefGear";
import { exportSpecOf as gearExportSpecOf } from "./chiefGearExport";
import { stateOf } from "./coreEvents";
import {
  exportedPlanOf,
  scoringDaysOf,
  withExportedPlan,
  withoutExportedPlan,
} from "./eventExport";
import type { ExportSpec } from "./eventExport";

/**
 * State of Power used to pay for the score of Chief Gear and Chief Charms. It now pays for the
 * materials used, so the old rows are gone and counts saved on them score nothing.
 */
const RETIRED_SCORE_ACTION = /^Raise (max )?Chief (Charm|Gear)/;

const LADDER_KIND_OF_PAGE: Record<string, LadderKind> = {
  chiefGear: "gear",
  chiefCharms: "charm",
};

const retiredActionsOf = (day: Record<string, number>) =>
  Object.keys(day).filter((action) => RETIRED_SCORE_ACTION.test(action));

const retiredDayIdsOf = (counts: EventUsage) =>
  Object.keys(counts).filter(
    (dayId) => retiredActionsOf(counts[dayId]).length > 0,
  );

const retiredImportPagesOf = (chief: Playthrough) =>
  Object.entries(chief.coreEvents?.imports ?? {})
    .filter(
      ([page, saved]) =>
        page in LADDER_KIND_OF_PAGE &&
        saved.event === "svs" &&
        retiredDayIdsOf(saved.counts).length > 0,
    )
    .map(([page]) => page);

const retiredManualCountsOf = (chief: Playthrough) =>
  Object.values(stateOf(chief, "svs").usage ?? {}).reduce(
    (total, day) =>
      total + retiredActionsOf(day).filter((action) => day[action] > 0).length,
    0,
  );

export interface RetiredSvsScoring {
  /** The pages whose plan was exported to State of Power with the old score rows. */
  importedPages: string[];
  /** The counts typed by the chief on the old score rows. */
  manualCounts: number;
}

export const retiredSvsScoringOf = (chief: Playthrough): RetiredSvsScoring => ({
  importedPages: retiredImportPagesOf(chief),
  manualCounts: retiredManualCountsOf(chief),
});

export const hasRetiredSvsScoring = (chief: Playthrough) => {
  const { importedPages, manualCounts } = retiredSvsScoringOf(chief);
  return importedPages.length > 0 || manualCounts > 0;
};

const specOfSavedPlan = (page: string, chief: Playthrough): ExportSpec => {
  const kind = LADDER_KIND_OF_PAGE[page];
  const items = itemsOf(kind, chief);
  const plan = runItemPlan(items, initialGoalMap(items));
  return kind === "gear" ? gearExportSpecOf(plan) : charmExportSpecOf(plan);
};

const withMaterialExport = (
  chief: Playthrough,
  page: string,
  saved: CoreEventImport,
): Playthrough => {
  const spec = specOfSavedPlan(page, chief);
  const group = spec.groups[0];
  const days = scoringDaysOf(chief, "svs", group);
  if (days.length === 0) return withoutExportedPlan(chief, page);
  const savedDay = retiredDayIdsOf(saved.counts)[0];
  const day = days.find((item) => item.id === savedDay) ?? days[0];
  return withExportedPlan(
    chief,
    spec,
    "svs",
    { [group.id]: day.id },
    saved.savedAt,
  );
};

const withoutRetiredManualCounts = (chief: Playthrough): Playthrough => {
  const usage = stateOf(chief, "svs").usage;
  if (!usage) return chief;
  const cleaned = Object.fromEntries(
    Object.entries(usage).map(([dayId, day]) => [
      dayId,
      Object.fromEntries(
        Object.entries(day).filter(
          ([action]) => !RETIRED_SCORE_ACTION.test(action),
        ),
      ),
    ]),
  );
  return {
    ...chief,
    events: { ...chief.events, svs: { ...chief.events?.svs, usage: cleaned } },
  };
};

/**
 * Moves a chief to the material rows of State of Power. A plan exported with the old score rows
 * is exported again from the saved plan of its page, on the same day, so its points come from the
 * materials of the plan as it is now. A plan with no goals left is removed. Counts typed on the old
 * rows cannot be turned into materials, so they are cleared.
 */
export const withUpdatedSvsScoring = (chief: Playthrough): Playthrough => {
  const exported = retiredImportPagesOf(chief).reduce(
    (current, page) =>
      withMaterialExport(
        current,
        page,
        exportedPlanOf(chief, page) as CoreEventImport,
      ),
    chief,
  );
  return withoutRetiredManualCounts(exported);
};
