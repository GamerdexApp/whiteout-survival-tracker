import { describe, expect, it } from "vitest";
import { ladderChecks, withCharmLevel } from "@/service/chiefGear";
import { chiefGearSlotList } from "@/data/game/chiefGear";
import { emptyChief, startedDaysAgo, withInventory } from "./fixtures";

const chiefWith = (inventory: Record<string, number>, ageDays: number) =>
  withInventory(
    { ...emptyChief(), serverStartDate: startedDaysAgo(ageDays) },
    inventory,
  );

const amber = (checks: ReturnType<typeof ladderChecks>) =>
  checks.find((check) => check.id === "lunar-amber")!;

const charmChiefWith = (
  inventory: Record<string, number>,
  charmLevelId: string | null,
) =>
  withCharmLevel(
    chiefWith(inventory, 500),
    chiefGearSlotList[0].id,
    0,
    charmLevelId,
  );

describe("chief gear plan conversions", () => {
  it("covers Lunar Amber with spare Design Plans once the converter is unlocked", () => {
    const chief = chiefWith({ "lunar-amber": 5, "design-plans": 130 }, 200);
    const checks = ladderChecks(
      [
        { itemId: "lunar-amber", amount: 20 },
        { itemId: "design-plans", amount: 30 },
      ],
      chief,
      "gear",
    );

    const plans = checks.find((check) => check.id === "design-plans")!;

    expect(amber(checks).available).toBe(5 + 10);
    expect(amber(checks).detail).toBe("10 from converting 100 Design Plans");
    expect(plans.available).toBe(30);
    expect(plans.detail).toBe("100 set aside for conversion");
  });

  it("converts only what the shortage needs", () => {
    const chief = chiefWith({ "lunar-amber": 18, "design-plans": 500 }, 200);
    const checks = ladderChecks(
      [{ itemId: "lunar-amber", amount: 20 }],
      chief,
      "gear",
    );

    expect(amber(checks).available).toBe(20);
    expect(amber(checks).detail).toBe("2 from converting 20 Design Plans");
  });

  it("does not spend Design Plans that the plan needs", () => {
    const chief = chiefWith({ "design-plans": 30 }, 200);
    const checks = ladderChecks(
      [
        { itemId: "lunar-amber", amount: 5 },
        { itemId: "design-plans", amount: 30 },
      ],
      chief,
      "gear",
    );

    expect(amber(checks).available).toBe(0);
    expect(amber(checks).detail).toBeUndefined();
  });

  it("covers Lunar Amber first, then Polishing Solution, then Hardened Alloy from spare Design Plans", () => {
    const chief = chiefWith({ "design-plans": 25 }, 200);
    const checks = ladderChecks(
      [
        { itemId: "hardened-alloy", amount: 600 },
        { itemId: "polishing-solution", amount: 30 },
        { itemId: "lunar-amber", amount: 1 },
      ],
      chief,
      "gear",
    );
    const check = (id: string) => checks.find((item) => item.id === id)!;

    expect(check("lunar-amber").available).toBe(1);
    expect(check("lunar-amber").detail).toBe(
      "1 from converting 10 Design Plans",
    );
    expect(check("polishing-solution").available).toBe(30);
    expect(check("polishing-solution").detail).toBe(
      "30 from converting 10 Design Plans",
    );
    expect(check("hardened-alloy").available).toBe(600);
    expect(check("hardened-alloy").detail).toBe(
      "600 from converting 2 Design Plans",
    );
  });

  it("does not convert Polishing Solution into Hardened Alloy", () => {
    const chief = chiefWith({ "polishing-solution": 100 }, 200);
    const checks = ladderChecks(
      [{ itemId: "hardened-alloy", amount: 500 }],
      chief,
      "gear",
    );

    expect(checks[0].available).toBe(0);
    expect(checks[0].detail).toBeUndefined();
  });

  it("stops at the weekly limit", () => {
    const chief = chiefWith({ "design-plans": 10_000 }, 200);
    const checks = ladderChecks(
      [{ itemId: "lunar-amber", amount: 900 }],
      chief,
      "gear",
    );

    expect(amber(checks).available).toBe(500);
  });

  it("counts nothing before the converter unlocks and names its day", () => {
    const chief = chiefWith({ "design-plans": 500 }, 100);
    const checks = ladderChecks(
      [{ itemId: "lunar-amber", amount: 20 }],
      chief,
      "gear",
    );

    expect(amber(checks).available).toBe(0);
    expect(amber(checks).detail).toBe(
      "The converter unlocks on server day 180.",
    );
  });

  it("counts conversions when the server start date is unknown", () => {
    const chief = withInventory(emptyChief(), { "design-plans": 100 });
    const checks = ladderChecks(
      [{ itemId: "lunar-amber", amount: 5 }],
      chief,
      "gear",
    );

    expect(amber(checks).available).toBe(5);
  });

  it("covers Charm Secrets from spare Charm Guides, then Charm Designs", () => {
    const chief = charmChiefWith(
      { "charm-guide": 60, "charm-design": 100, "charm-secrets": 1 },
      "level-11-stage-0",
    );
    const checks = ladderChecks(
      [{ itemId: "charm-secrets", amount: 4 }],
      chief,
      "charm",
    );
    const secrets = checks[0];

    expect(secrets.available).toBe(4);
    expect(secrets.detail).toBe(
      "1 from converting 40 Charm Guide · 2 from converting 80 Charm Design",
    );
  });

  it("covers Charm Designs from spare Charm Guides after Charm Secrets", () => {
    const chief = charmChiefWith({ "charm-guide": 100 }, "level-11-stage-0");
    const checks = ladderChecks(
      [
        { itemId: "charm-design", amount: 10 },
        { itemId: "charm-secrets", amount: 1 },
      ],
      chief,
      "charm",
    );
    const design = checks.find((check) => check.id === "charm-design")!;
    const secrets = checks.find((check) => check.id === "charm-secrets")!;

    expect(secrets.available).toBe(1);
    expect(design.available).toBe(10);
    expect(design.detail).toBe("10 from converting 20 Charm Guide");
  });

  it("counts no charm conversion until a Chief Charm reaches level 11", () => {
    const chief = charmChiefWith({ "charm-guide": 500 }, "level-10-stage-4");
    const [secrets] = ladderChecks(
      [{ itemId: "charm-secrets", amount: 2 }],
      chief,
      "charm",
    );

    expect(secrets.available).toBe(0);
    expect(secrets.detail).toBe(
      "The converter unlocks when a Chief Charm reaches level 11.",
    );
  });

  it("unlocks the charm converter when a plan goal reaches level 11", () => {
    const slotId = chiefGearSlotList[0].id;
    const chief = {
      ...charmChiefWith({ "charm-guide": 100 }, "level-10-stage-4"),
      chiefCharmsPlan: {
        savedAt: "2026-12-05T00:00:00.000Z",
        goals: { [slotId]: ["level-12-stage-0"] },
      },
    };
    const [secrets] = ladderChecks(
      [{ itemId: "charm-secrets", amount: 2 }],
      chief,
      "charm",
    );

    expect(secrets.available).toBe(2);
  });

  it("leaves other materials on their own count", () => {
    const chief = chiefWith({ "hardened-alloy": 7 }, 200);
    const [alloy] = ladderChecks(
      [{ itemId: "hardened-alloy", amount: 50 }],
      chief,
      "gear",
    );

    expect(alloy.available).toBe(7);
    expect(alloy.detail).toBeUndefined();
  });
});
