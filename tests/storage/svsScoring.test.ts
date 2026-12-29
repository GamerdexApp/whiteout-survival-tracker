import { describe, expect, it } from "vitest";
import type { Playthrough } from "@/types/app";
import { exportSpecOf as charmSpecOf } from "@/service/chiefCharmExport";
import { withSavedGoals } from "@/service/chiefGear";
import type { PlanGoalMap } from "@/service/chiefGear";
import {
  charmItems,
  gearItems,
  initialGoalMap,
  runItemPlan,
} from "@/service/chiefGear";
import { exportSpecOf as gearSpecOf } from "@/service/chiefGearExport";
import { calculateEvent, stateOf } from "@/service/coreEvents";
import {
  earnablePointsOf,
  exportedPlanOf,
  withExportedPlan,
} from "@/service/eventExport";
import {
  hasRetiredSvsScoring,
  retiredSvsScoringOf,
  withUpdatedSvsScoring,
} from "@/service/svsScoring";
import { veteranChief } from "./fixtures";

const SAVED_AT = "2026-12-29T12:00:00.000Z";
const OLD_CHARM_ROW = "Raise Chief Charm max score by 1";
const OLD_GEAR_ROW = "Raise max Chief Gear score by 1 (excluding Charm)";

const withCharmPlan = (chief: Playthrough): Playthrough =>
  withSavedGoals(
    chief,
    "charm",
    { ...initialGoalMap(charmItems(chief)), "cap:0": "level-3" } as PlanGoalMap,
    SAVED_AT,
  );

const withGearPlan = (chief: Playthrough): Playthrough =>
  withSavedGoals(
    chief,
    "gear",
    {
      ...initialGoalMap(gearItems(chief)),
      cap: "common-star-1",
    } as PlanGoalMap,
    SAVED_AT,
  );

const charmPlan = (chief: Playthrough) =>
  runItemPlan(charmItems(chief), initialGoalMap(charmItems(chief)));
const gearPlan = (chief: Playthrough) =>
  runItemPlan(gearItems(chief), initialGoalMap(gearItems(chief)));

const pointsIn = (
  chief: Playthrough,
  spec: ReturnType<typeof charmSpecOf>,
  event: string,
) =>
  earnablePointsOf(chief, spec).find((entry) => entry.event === event)?.total ??
  0;

describe("Chief Charm export", () => {
  const chief = withCharmPlan(veteranChief());

  it("scores State of Power by the materials used: 2,800 for each Charm Guide and Charm Design", () => {
    const plan = charmPlan(chief);
    expect(plan.total.materials).toEqual([
      { itemId: "charm-guide", amount: 105 },
      { itemId: "charm-design", amount: 60 },
    ]);
    expect(pointsIn(chief, charmSpecOf(plan), "svs")).toBe(
      105 * 2800 + 60 * 2800,
    );
  });

  it("scores the other events by the score of the plan", () => {
    const plan = charmPlan(chief);
    expect(pointsIn(chief, charmSpecOf(plan), "king")).toBe(
      plan.total.eventPoints.kingOfIcefield,
    );
    expect(pointsIn(chief, charmSpecOf(plan), "showdown")).toBe(
      plan.total.eventPoints.allianceShowdown,
    );
  });

  it("exports the materials on a day of State of Power that has the rows", () => {
    const plan = charmPlan(chief);
    const exported = withExportedPlan(
      chief,
      charmSpecOf(plan),
      "svs",
      { score: "3" },
      SAVED_AT,
    );
    expect(exportedPlanOf(exported, "chiefCharms")?.counts).toEqual({
      "3": { "Use 1 Charm Guide": 105, "Use 1 Charm Design": 60 },
    });
    expect(calculateEvent(exported, "svs").event.total).toBe(
      105 * 2800 + 60 * 2800,
    );
  });
});

describe("Chief Gear export", () => {
  const chief = withGearPlan(veteranChief());

  it("pays Hardened Alloy once for each 50 and the other materials for each one", () => {
    const plan = gearPlan(chief);
    expect(plan.total.materials).toEqual([
      { itemId: "hardened-alloy", amount: 5300 },
      { itemId: "polishing-solution", amount: 55 },
    ]);
    expect(pointsIn(chief, gearSpecOf(plan), "svs")).toBe(
      (5300 / 50) * 144 + 55 * 288,
    );
  });

  it("saves the Hardened Alloy as a count of 50s", () => {
    const exported = withExportedPlan(
      chief,
      gearSpecOf(gearPlan(chief)),
      "svs",
      { score: "5" },
      SAVED_AT,
    );
    expect(exportedPlanOf(exported, "chiefGear")?.counts).toEqual({
      "5": { "Use 50 Hardened Alloy": 106, "Use 1 Polishing Solution": 55 },
    });
  });
});

describe("updating the retired score rows of State of Power", () => {
  const retiredImport = (page: string, action: string, day: string) => ({
    event: "svs" as const,
    savedAt: SAVED_AT,
    counts: { [day]: { [action]: 5000 } },
  });

  it("finds nothing to update when no count sits on a retired row", () => {
    expect(hasRetiredSvsScoring(withCharmPlan(veteranChief()))).toBe(false);
  });

  it("rebuilds an old charm export from the saved plan on the same day", () => {
    const chief: Playthrough = {
      ...withCharmPlan(veteranChief()),
      coreEvents: {
        imports: {
          chiefCharms: retiredImport("chiefCharms", OLD_CHARM_ROW, "4"),
        },
      },
    };
    expect(retiredSvsScoringOf(chief)).toEqual({
      importedPages: ["chiefCharms"],
      manualCounts: 0,
    });

    const updated = withUpdatedSvsScoring(chief);

    expect(exportedPlanOf(updated, "chiefCharms")).toEqual({
      event: "svs",
      savedAt: SAVED_AT,
      counts: { "4": { "Use 1 Charm Guide": 105, "Use 1 Charm Design": 60 } },
      upgrades: [],
    });
    expect(hasRetiredSvsScoring(updated)).toBe(false);
  });

  it("rebuilds an old gear export, with its upgrades, on the same day", () => {
    const chief: Playthrough = {
      ...withGearPlan(veteranChief()),
      coreEvents: {
        imports: { chiefGear: retiredImport("chiefGear", OLD_GEAR_ROW, "5") },
      },
    };

    const updated = withUpdatedSvsScoring(chief);
    const rebuilt = exportedPlanOf(updated, "chiefGear");

    expect(rebuilt?.counts).toEqual({
      "5": { "Use 50 Hardened Alloy": 106, "Use 1 Polishing Solution": 55 },
    });
    expect(rebuilt?.upgrades?.map((upgrade) => upgrade.day)).toEqual(["5"]);
  });

  it("removes an old export whose plan has no goals left", () => {
    const chief: Playthrough = {
      ...veteranChief(),
      coreEvents: {
        imports: {
          chiefCharms: retiredImport("chiefCharms", OLD_CHARM_ROW, "1"),
        },
      },
    };
    expect(
      exportedPlanOf(withUpdatedSvsScoring(chief), "chiefCharms"),
    ).toBeUndefined();
  });

  it("leaves an export to another event on the old rows alone", () => {
    const imports = {
      chiefCharms: {
        event: "king" as const,
        savedAt: SAVED_AT,
        counts: { "1": { "Raise Chief Charm max score by 1": 5000 } },
      },
    };
    const chief: Playthrough = {
      ...withCharmPlan(veteranChief()),
      coreEvents: { imports },
    };
    expect(hasRetiredSvsScoring(chief)).toBe(false);
    expect(withUpdatedSvsScoring(chief).coreEvents?.imports).toEqual(imports);
  });

  it("clears counts typed on the retired rows and keeps the rest", () => {
    const chief: Playthrough = {
      ...veteranChief(),
      events: {
        svs: {
          usage: {
            "1": {
              [OLD_CHARM_ROW]: 100,
              "Use 1 Fire Crystal Shard for Research": 7,
            },
            "5": { [OLD_GEAR_ROW]: 20 },
          },
        },
      },
    };
    expect(retiredSvsScoringOf(chief).manualCounts).toBe(2);

    const updated = withUpdatedSvsScoring(chief);

    expect(stateOf(updated, "svs").usage).toEqual({
      "1": { "Use 1 Fire Crystal Shard for Research": 7 },
      "5": {},
    });
    expect(hasRetiredSvsScoring(updated)).toBe(false);
  });

  it("is not offered again after the update", () => {
    const chief: Playthrough = {
      ...withCharmPlan(withGearPlan(veteranChief())),
      coreEvents: {
        imports: {
          chiefCharms: retiredImport("chiefCharms", OLD_CHARM_ROW, "1"),
          chiefGear: retiredImport("chiefGear", OLD_GEAR_ROW, "5"),
        },
      },
    };
    const once = withUpdatedSvsScoring(chief);
    expect(withUpdatedSvsScoring(once)).toEqual(once);
  });
});
