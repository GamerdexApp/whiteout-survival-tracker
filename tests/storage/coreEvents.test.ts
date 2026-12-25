import { describe, expect, it } from "vitest";
import {
  calculateEvent,
  dayNoteOf,
  hasAllianceRank,
  scoringRowsOf,
  withActionCount,
} from "@/service/coreEvents";
import { SVS_BATTLE_DAY_ID } from "@/data/game/coreEvents";
import { emptyChief } from "./fixtures";

describe("SvS total points", () => {
  it("counts days 1 to 5 in the total and keeps the Battle Phase apart", () => {
    const base = emptyChief();
    const dayOne = scoringRowsOf("svs", "1", base)[0];
    const battle = scoringRowsOf("svs", SVS_BATTLE_DAY_ID, base)[0];
    const chief = withActionCount(
      withActionCount(base, "svs", "1", dayOne.action, 10),
      "svs",
      SVS_BATTLE_DAY_ID,
      battle.action,
      10,
    );
    const result = calculateEvent(chief, "svs");

    expect(result.event.total).toBe(10 * dayOne.points);
    expect(result.battle?.total).toBe(10 * battle.points);
    expect(result.days.find((day) => day.id === SVS_BATTLE_DAY_ID)?.total).toBe(
      10 * battle.points,
    );
  });
});

describe("alliance rank", () => {
  it("applies to every core event except King of Icefield, which scores players alone", () => {
    expect(hasAllianceRank("king")).toBe(false);
    expect(hasAllianceRank("svs")).toBe(true);
    expect(hasAllianceRank("showdown")).toBe(true);
    expect(hasAllianceRank("hall")).toBe(true);
  });
});

describe("day notes", () => {
  it("shows no note on King of Icefield days", () => {
    const chief = emptyChief();

    for (const day of ["1", "3", "4", "6", "7"]) {
      expect(dayNoteOf("king", day, chief)).toBeUndefined();
    }
    expect(dayNoteOf("svs", "5", chief)).toBeTruthy();
  });
});
