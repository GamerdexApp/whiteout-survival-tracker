import { describe, expect, it } from "vitest";
import { chiefBuffs } from "@/service/bonuses";
import { withVipLevel } from "@/service/vip";
import { emptyChief } from "./fixtures";

const vipSources = (chief: ReturnType<typeof emptyChief>) =>
  chiefBuffs(chief)
    .categories.flatMap((category) => category.sources)
    .filter((source) => source.type === "vip");

describe("VIP in the Bonuses", () => {
  it("counts the VIP bonuses of the saved level, with no setting needed", () => {
    const sources = vipSources(withVipLevel(emptyChief(), 12));

    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source.label === "VIP 12")).toBe(true);
  });

  it("leaves the VIP bonuses out when the chief turned VIP off", () => {
    const chief = { ...withVipLevel(emptyChief(), 12), vipActive: false };

    expect(vipSources(chief)).toEqual([]);
  });

  it("brings the same bonuses back when the switch is turned on again", () => {
    const on = withVipLevel(emptyChief(), 12);
    const off = { ...on, vipActive: false };
    const backOn = { ...off, vipActive: true };

    expect(chiefBuffs(backOn)).toEqual(chiefBuffs(on));
    expect(chiefBuffs(off)).not.toEqual(chiefBuffs(on));
  });
});
