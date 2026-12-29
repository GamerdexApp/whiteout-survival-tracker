import { describe, expect, it } from "vitest";
import type { Playthrough } from "@/types/app";
import {
  bearCalcProfileOf,
  defaultBearCalcOptions,
} from "@/service/bearCalcExport";
import { baseDeploymentCapacityOf } from "@/service/deploymentCapacity";
import {
  buildFormationPlan,
  FORMATION_COUNT,
  withFilledTroops,
  withFormationHero,
  withFormationName,
  withFormationOptions,
  withFormationPercent,
  withFormationQuantity,
} from "@/service/formations";
import { veteranChief } from "./fixtures";

const ursaSkill = (skillLevel: number): Playthrough["experts"] => ({
  cyrille: {
    recruited: true,
    affinity: 100,
    advanced: true,
    skills: [skillLevel, skillLevel, skillLevel, skillLevel],
  },
});

const chief: Playthrough = {
  ...veteranChief(),
  heroes: {
    natalia: { owned: true, star: 5, tier: 0, level: 80 },
    molly: { owned: true, star: 2, tier: 1, level: 60 },
  },
  troops: {
    infantry: { counts: { "10": 700_000, "5": 100_000 } },
    lancer: { counts: { "10": 100_000 } },
    marksman: { counts: { "10": 100_000 } },
  },
};

describe("formation plan", () => {
  it("has seven empty marches for a chief with no saved plan", () => {
    const plan = buildFormationPlan(chief, "bearTrap");
    expect(plan.formations).toHaveLength(FORMATION_COUNT);
    expect(plan.formations.every((item) => item.name === null)).toBe(true);
    expect(plan.formations.every((item) => item.percentTotal === 0)).toBe(true);
    expect(plan.gemBoost).toBe("none");
    expect(plan.petBoost).toBe(false);
  });

  it("keeps each event separate", () => {
    const saved = withFormationName(chief, "crazyJoe", 2, "Wave 1");
    expect(buildFormationPlan(saved, "crazyJoe").formations[2].name).toBe(
      "Wave 1",
    );
    expect(buildFormationPlan(saved, "bearTrap").formations[2].name).toBeNull();
  });

  it("reads a hero that the chief does not own as none", () => {
    const saved = withFormationHero(chief, "bearTrap", 0, "infantry", "hector");
    expect(
      buildFormationPlan(saved, "bearTrap").formations[0].heroes.infantry,
    ).toBeNull();
  });

  it("keeps the percents between 0 and 100", () => {
    const saved = withFormationPercent(chief, "bearTrap", 0, "infantry", 250);
    expect(
      buildFormationPlan(saved, "bearTrap").formations[0].percents.infantry,
    ).toBe(100);
  });
});

describe("formation squad size", () => {
  it("adds the capacity of a picked hero to the base capacity", () => {
    const withNatalia = withFormationHero(
      chief,
      "crazyJoe",
      1,
      "infantry",
      "natalia",
    );
    const plan = buildFormationPlan(withNatalia, "crazyJoe");
    expect(plan.formations[1].squadSize).toBe(
      baseDeploymentCapacityOf(chief) + 13_470,
    );
    expect(plan.formations[2].squadSize).toBe(baseDeploymentCapacityOf(chief));
  });

  it("adds Ursa's Bane to Bear Trap and not to Crazy Joe", () => {
    const expert = { ...chief, experts: ursaSkill(3) };
    expect(buildFormationPlan(expert, "bearTrap").formations[0].squadSize).toBe(
      buildFormationPlan(chief, "bearTrap").formations[0].squadSize + 9_000,
    );
    expect(buildFormationPlan(expert, "crazyJoe").formations[1].squadSize).toBe(
      buildFormationPlan(chief, "crazyJoe").formations[1].squadSize,
    );
  });

  it("ignores Ursa's Bane when Cyrille is not recruited", () => {
    const notRecruited: Playthrough = {
      ...chief,
      experts: { cyrille: { recruited: false, skills: [3, 3, 3, 3] } },
    };
    expect(
      buildFormationPlan(notRecruited, "bearTrap").formations[0].squadSize,
    ).toBe(buildFormationPlan(chief, "bearTrap").formations[0].squadSize);
  });

  it("adds the Snow Ape only when the pet boost is on and the pet is unlocked", () => {
    const withApe: Playthrough = {
      ...chief,
      pets: { "snow-ape": { unlocked: true, level: 55, advanced: false } },
    };
    const off = buildFormationPlan(withApe, "crazyJoe").formations[1].squadSize;
    const on = buildFormationPlan(
      withFormationOptions(withApe, "crazyJoe", { petBoost: true }),
      "crazyJoe",
    ).formations[1].squadSize;
    expect(on - off).toBe(7_500);
    const locked = buildFormationPlan(
      withFormationOptions(chief, "crazyJoe", { petBoost: true }),
      "crazyJoe",
    ).formations[1].squadSize;
    expect(locked).toBe(
      buildFormationPlan(chief, "crazyJoe").formations[1].squadSize,
    );
  });

  it("multiplies the whole capacity by the gem boost", () => {
    const base = buildFormationPlan(chief, "bearTrap").formations[0].squadSize;
    const boosted = buildFormationPlan(
      withFormationOptions(chief, "bearTrap", { gemBoost: "20" }),
      "bearTrap",
    ).formations[0].squadSize;
    expect(boosted).toBe(Math.round(base * 1.2));
  });

  it("matches the squad size in the Bear Hunt export for the same heroes", () => {
    const expert: Playthrough = { ...chief, experts: ursaSkill(10) };
    const { starters } = defaultBearCalcOptions(expert);
    let current = expert;
    for (const troopId of ["infantry", "lancer", "marksman"] as const) {
      current = withFormationHero(
        current,
        "bearTrap",
        0,
        troopId,
        starters[troopId],
      );
    }
    const exported = bearCalcProfileOf(expert, {
      ...defaultBearCalcOptions(expert),
      starters,
    }).base_squad_size;
    expect(
      buildFormationPlan(current, "bearTrap").formations[0].squadSize,
    ).toBe(exported);
  });
});

describe("formation troop check", () => {
  const percentsOf = (current: Playthrough, index: number) =>
    withFormationPercent(
      withFormationPercent(
        withFormationPercent(current, "crazyJoe", index, "infantry", 50),
        "crazyJoe",
        index,
        "lancer",
        20,
      ),
      "crazyJoe",
      index,
      "marksman",
      30,
    );
  const planned = [0, 1, 2, 3, 4, 5, 6].reduce(
    percentsOf,
    withFormationOptions(chief, "crazyJoe", { inputMode: "percent" }),
  );

  it("needs the share of the squad for each troop type", () => {
    const plan = buildFormationPlan(planned, "crazyJoe");
    const [, first] = plan.formations;
    expect(first.percentTotal).toBe(100);
    expect(first.troops.infantry).toBe(Math.round(first.squadSize * 0.5));
    expect(plan.needs.infantry.needed).toBe(first.troops.infantry * 6);
  });

  it("reports a shortage as a negative balance and spare troops as a positive one", () => {
    const plan = buildFormationPlan(planned, "crazyJoe");
    expect(plan.needs.lancer.owned).toBe(100_000);
    expect(plan.needs.lancer.balance).toBe(100_000 - plan.needs.lancer.needed);
    expect(plan.enough).toBe(
      plan.needs.infantry.balance >= 0 &&
        plan.needs.lancer.balance >= 0 &&
        plan.needs.marksman.balance >= 0,
    );
  });

  it("counts only troops at the lowest tier or above", () => {
    const all = buildFormationPlan(planned, "crazyJoe").needs.infantry.owned;
    const high = buildFormationPlan(
      withFormationOptions(planned, "crazyJoe", { minTier: 8 }),
      "crazyJoe",
    ).needs.infantry.owned;
    expect(all).toBe(800_000);
    expect(high).toBe(700_000);
  });
});

describe("joiner squad size limit", () => {
  const limited = (eventId: "bearTrap" | "crazyJoe", limit: number) =>
    buildFormationPlan(
      withFormationOptions(chief, eventId, { joinerLimit: limit }),
      eventId,
    );

  it("caps formations 2 to 7 and leaves the Rally Lead alone", () => {
    const [lead, ...joiners] = limited("bearTrap", 400).formations;
    expect(lead.squadSize).toBe(baseDeploymentCapacityOf(chief));
    expect(lead.limited).toBe(false);
    expect(joiners).toHaveLength(6);
    expect(
      joiners.every((item) => item.squadSize === 400 && item.limited),
    ).toBe(true);
  });

  it("takes the troops of a capped march from the limit", () => {
    const withShare = withFormationPercent(
      withFormationOptions(chief, "bearTrap", { joinerLimit: 400 }),
      "bearTrap",
      1,
      "infantry",
      50,
    );
    expect(
      buildFormationPlan(withShare, "bearTrap").formations[1].troops.infantry,
    ).toBe(200);
  });

  it("does not raise a squad that is already under the limit", () => {
    const plan = limited("bearTrap", 9_000_000);
    expect(plan.formations[1].squadSize).toBe(baseDeploymentCapacityOf(chief));
    expect(plan.formations[1].limited).toBe(false);
  });

  it("means no limit at 0", () => {
    const plan = limited("bearTrap", 0);
    expect(plan.formations.every((item) => !item.limited)).toBe(true);
  });

  it("does not apply to Crazy Joe", () => {
    const plan = limited("crazyJoe", 400);
    expect(plan.joinerLimit).toBe(0);
    expect(plan.formations[1].squadSize).toBe(baseDeploymentCapacityOf(chief));
  });
});

describe("Crazy Joe rally", () => {
  it("holds heroes and no troops", () => {
    const withShares = withFormationPercent(
      withFormationHero(chief, "crazyJoe", 0, "infantry", "natalia"),
      "crazyJoe",
      0,
      "infantry",
      80,
    );
    const [rally, joiner] = buildFormationPlan(
      withShares,
      "crazyJoe",
    ).formations;
    expect(rally.heroesOnly).toBe(true);
    expect(rally.heroes.infantry).toBe("natalia");
    expect(rally.percents.infantry).toBe(0);
    expect(rally.percentTotal).toBe(0);
    expect(rally.squadSize).toBe(0);
    expect(rally.troops.infantry).toBe(0);
    expect(joiner.heroesOnly).toBe(false);
  });

  it("does not make formation 1 of Bear Trap heroes only", () => {
    expect(buildFormationPlan(chief, "bearTrap").formations[0].heroesOnly).toBe(
      false,
    );
  });

  it("leaves the rally out of the troop totals", () => {
    const filled = withFilledTroops(chief, "crazyJoe");
    const plan = buildFormationPlan(filled, "crazyJoe");
    const joinerTotal = plan.formations
      .slice(1)
      .reduce((sum, item) => sum + item.troops.infantry, 0);
    expect(plan.needs.infantry.needed).toBe(joinerTotal);
  });
});

describe("troop fill", () => {
  const squad = baseDeploymentCapacityOf(chief);
  const small = (
    infantry: number,
    lancer: number,
    marksman: number,
  ): Playthrough => ({
    ...chief,
    troops: {
      infantry: { counts: { "10": infantry } },
      lancer: { counts: { "10": lancer } },
      marksman: { counts: { "10": marksman } },
    },
  });
  const marches = (troops: Playthrough) =>
    buildFormationPlan(
      withFilledTroops(
        withFormationOptions(troops, "crazyJoe", { inputMode: "percent" }),
        "crazyJoe",
      ),
      "crazyJoe",
    ).formations.slice(1);

  it("spreads the Infantry evenly over formations 2 to 7", () => {
    const shares = marches(small(squad * 3, 0, 0)).map(
      (item) => item.percents.infantry,
    );
    expect(shares).toEqual([50, 50, 50, 50, 50, 50]);
  });

  it("puts the Lancers into the room the Infantry leave, evenly", () => {
    const shares = marches(small(squad * 3, squad * 1.5, 0)).map(
      (item) => item.percents,
    );
    shares.forEach((item) =>
      expect(item).toMatchObject({ infantry: 50, lancer: 25, marksman: 0 }),
    );
  });

  it("fills the rest of every march with Marksmen", () => {
    const shares = marches(small(squad * 3, squad * 1.5, squad * 20)).map(
      (item) => item.percents,
    );
    shares.forEach((item) =>
      expect(item).toMatchObject({ infantry: 50, lancer: 25, marksman: 25 }),
    );
  });

  it("stops at the squad size when there are more Infantry than room", () => {
    const shares = marches(small(squad * 20, squad * 20, squad * 20)).map(
      (item) => item.percents,
    );
    shares.forEach((item) =>
      expect(item).toMatchObject({ infantry: 100, lancer: 0, marksman: 0 }),
    );
  });

  it("keeps every march at 100% while troops last", () => {
    const plan = marches(small(squad * 0.7, squad * 0.4, squad * 20));
    expect(plan.every((item) => item.percentTotal === 100)).toBe(true);
  });

  it("leaves the marches short when the troops run out", () => {
    const plan = marches(small(squad * 3, 0, 0));
    expect(plan.every((item) => item.percentTotal === 50)).toBe(true);
  });

  it("leaves the marches empty when the chief has no troops", () => {
    expect(
      marches(small(0, 0, 0)).every((item) => item.percentTotal === 0),
    ).toBe(true);
  });

  it("counts only troops at the lowest tier and above", () => {
    const tiered = withFormationOptions(
      small(squad, squad, squad),
      "crazyJoe",
      {
        minTier: 11,
      },
    );
    expect(marches(tiered).every((item) => item.percentTotal === 0)).toBe(true);
  });

  it("leaves the rally without a share", () => {
    const [rally] = buildFormationPlan(
      withFilledTroops(small(squad * 3, 0, 0), "crazyJoe"),
      "crazyJoe",
    ).formations;
    expect(rally.percentTotal).toBe(0);
    expect(rally.troopTotal).toBe(0);
  });
});

describe("input mode", () => {
  it("starts Crazy Joe with quantities and Bear Trap with percents", () => {
    expect(buildFormationPlan(chief, "crazyJoe").inputMode).toBe("quantity");
    expect(buildFormationPlan(chief, "bearTrap").inputMode).toBe("percent");
  });

  it("keeps a saved mode for its event only", () => {
    const saved = withFormationOptions(chief, "bearTrap", {
      inputMode: "quantity",
    });
    expect(buildFormationPlan(saved, "bearTrap").inputMode).toBe("quantity");
    expect(buildFormationPlan(saved, "crazyJoe").inputMode).toBe("quantity");
    const percent = withFormationOptions(chief, "crazyJoe", {
      inputMode: "percent",
    });
    expect(buildFormationPlan(percent, "crazyJoe").inputMode).toBe("percent");
    expect(buildFormationPlan(percent, "bearTrap").inputMode).toBe("percent");
  });

  it("takes the typed troop counts in the quantity mode", () => {
    const typed = withFormationQuantity(
      chief,
      "crazyJoe",
      1,
      "infantry",
      12_345,
    );
    const [, march] = buildFormationPlan(typed, "crazyJoe").formations;
    expect(march.troops.infantry).toBe(12_345);
    expect(march.troopTotal).toBe(12_345);
    expect(buildFormationPlan(typed, "crazyJoe").needs.infantry.needed).toBe(
      12_345,
    );
  });

  it("ignores the typed counts in the percent mode and the shares in the quantity mode", () => {
    const both = withFormationQuantity(
      withFormationPercent(chief, "bearTrap", 1, "infantry", 50),
      "bearTrap",
      1,
      "infantry",
      999,
    );
    const percentMode = buildFormationPlan(both, "bearTrap").formations[1];
    expect(percentMode.troops.infantry).toBe(
      Math.round(percentMode.squadSize / 2),
    );
    const quantityMode = buildFormationPlan(
      withFormationOptions(both, "bearTrap", { inputMode: "quantity" }),
      "bearTrap",
    ).formations[1];
    expect(quantityMode.troops.infantry).toBe(999);
  });

  it("flags a march whose troops are more than its squad size", () => {
    const over = withFormationQuantity(
      chief,
      "crazyJoe",
      1,
      "infantry",
      10_000_000,
    );
    const [, march] = buildFormationPlan(over, "crazyJoe").formations;
    expect(march.overSquad).toBe(true);
    const fine = withFormationQuantity(chief, "crazyJoe", 1, "infantry", 1);
    expect(buildFormationPlan(fine, "crazyJoe").formations[1].overSquad).toBe(
      false,
    );
  });

  it("gives the rally no troops in either mode", () => {
    const typed = withFormationQuantity(chief, "crazyJoe", 0, "infantry", 500);
    expect(buildFormationPlan(typed, "crazyJoe").formations[0].troopTotal).toBe(
      0,
    );
  });

  it("fills exact counts in the quantity mode", () => {
    const owned: Playthrough = {
      ...chief,
      troops: {
        infantry: { counts: { "10": 1_501 } },
        lancer: { counts: { "10": 0 } },
        marksman: { counts: { "10": 0 } },
      },
    };
    const plan = buildFormationPlan(
      withFilledTroops(owned, "crazyJoe"),
      "crazyJoe",
    );
    expect(
      plan.formations
        .slice(1)
        .reduce((sum, item) => sum + item.troops.infantry, 0),
    ).toBe(1_501);
    expect(plan.formations[1].troops.infantry).toBe(251);
    expect(plan.formations[6].troops.infantry).toBe(250);
    expect(plan.needs.infantry.balance).toBe(0);
  });
});
