import { describe, expect, it } from "vitest";
import { parseBackup } from "@/service/backup";
import { emptyChief } from "./fixtures";

const file = (vipActive: unknown) =>
  JSON.stringify({
    playthroughs: [{ ...emptyChief(), vipActive }],
    activePlaythroughId: "chief-1",
  });

describe("a backup file and the VIP switch", () => {
  it("loads a chief with the VIP switch on or off", () => {
    for (const value of [true, false]) {
      const result = parseBackup(file(value));

      expect(result.ok).toBe(true);
      if (result.ok) expect(result.data.playthroughs[0].vipActive).toBe(value);
    }
  });

  it("loads a chief that has no VIP switch", () => {
    const result = parseBackup(file(undefined));

    expect(result.ok).toBe(true);
  });

  it("refuses the whole file when the VIP switch is not on or off", () => {
    const result = parseBackup(file("yes"));

    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toContain("VIP setting that is not on or off");
  });
});
