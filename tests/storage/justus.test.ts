import { describe, expect, it } from "vitest";
import type { Playthrough } from "@/types/app";
import { chiefBuffs } from "@/service/bonuses";
import { buildExpertViews, summarizeExperts } from "@/service/experts";
import { justusLevelOf } from "@/service/labyrinth";
import { summarizePower } from "@/service/overviewPower";
import { hasPowerValues, trackedExperts } from "@/data/game/experts";
import { veteranChief } from "./fixtures";

const withExperts = (
  experts: NonNullable<Playthrough["experts"]>,
): Playthrough => ({
  ...veteranChief(),
  experts,
});

const justus = (affinity: number, advanced = true) =>
  withExperts({
    justus: { recruited: true, affinity, advanced, skills: [3, 2, 1, 1] },
  });

const total = (chief: Playthrough, statKey: string) =>
  chiefBuffs(chief).categories.find((category) => category.statKey === statKey)
    ?.total;

const summary = (chief: Playthrough) =>
  summarizeExperts(buildExpertViews(chief));

describe("Justus on the Experts page", () => {
  it("is one of the experts the tracker follows, because every affinity level has a stat bonus", () => {
    expect(trackedExperts.map((expert) => expert.id)).toContain("justus");
    expect(buildExpertViews(veteranChief())).toHaveLength(11);
  });

  it("has no power values, unlike the other experts", () => {
    const byId = (id: string) =>
      trackedExperts.find((expert) => expert.id === id)!;

    expect(hasPowerValues(byId("justus"))).toBe(false);
    expect(hasPowerValues(byId("holger"))).toBe(true);
  });
});

describe("the affinity of Justus in the Bonuses", () => {
  it("gives Troops Attack and Troops Defense at his affinity level", () => {
    expect(total(justus(5), "troops-attack")).toBe(1.88);
    expect(total(justus(5), "troops-defense")).toBe(1.88);
  });

  it("counts the bonus of the level before until he advances at a multiple of 10", () => {
    expect(total(justus(30, false), "troops-attack")).toBe(4.88);
    expect(total(justus(30, true), "troops-attack")).toBe(5.55);
  });

  it("adds up with another expert that buffs the same stats", () => {
    const chief = withExperts({
      justus: { recruited: true, affinity: 30, advanced: true },
      holger: { recruited: true, affinity: 30, advanced: true },
    });

    expect(total(chief, "troops-attack")).toBe(11.1);
  });

  it("adds nothing for Justus when he is not recruited", () => {
    expect(
      total(
        withExperts({ justus: { recruited: false, affinity: 30 } }),
        "troops-attack",
      ),
    ).toBeUndefined();
  });
});

describe("the power of Justus, which the package does not have", () => {
  it("is counted as an expert without a power value, and adds 0", () => {
    const result = summary(justus(30));

    expect(result.unknownPower).toBe(1);
    expect(result.powerNow).toBe(0);
  });

  it("does not count him as unknown while he is not recruited, but keeps him in the experts without power", () => {
    const result = summary(veteranChief());

    expect(result.unknownPower).toBe(0);
    expect(result.withoutPower).toBe(1);
  });

  it("leaves the power of the other recruited experts in the total", () => {
    const chief = withExperts({
      justus: { recruited: true, affinity: 30, advanced: true },
      holger: { recruited: true, affinity: 30, advanced: true },
    });

    expect(summary(chief).unknownPower).toBe(1);
    expect(summary(chief).powerNow).toBeGreaterThan(0);
  });

  it("is listed as an item without a value in the Experts row of the power overview", () => {
    const row = (chief: Playthrough) =>
      summarizePower(chief).rows.find((entry) => entry.id === "experts")!;

    expect(row(justus(30)).withoutValue).toBe(1);
    expect(row(veteranChief()).withoutValue).toBe(0);
  });
});

describe("the Glorious Gains level of Justus in the Labyrinth", () => {
  it("is read from the level saved on the Experts page", () => {
    expect(justusLevelOf(justus(30))).toBe(3);
  });

  it("is 0 while he is not recruited", () => {
    expect(justusLevelOf(veteranChief())).toBe(0);
  });
});
