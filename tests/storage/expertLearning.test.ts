import { describe, expect, it } from "vitest";
import type { ExpertState, Playthrough } from "@/types/app";
import {
  learningTargets,
  sessions,
  startLearning,
} from "@/service/expertLearning";
import { buildExpertViews, skillCapOf } from "@/service/experts";
import { learningJob } from "@/service/queues";
import { veteranChief } from "./fixtures";

const SKILLS = {
  entrapment: 0,
  scavenging: 1,
  weaponMaster: 2,
  ursasBane: 3,
};

const cyrille = (state: ExpertState): Playthrough => ({
  ...veteranChief(),
  experts: { cyrille: { recruited: true, ...state } },
});

const viewOf = (chief: Playthrough) =>
  buildExpertViews(chief).find((view) => view.expert.id === "cyrille")!;

const skillsToLearn = (chief: Playthrough) =>
  learningTargets(chief).find((target) => target.expertId === "cyrille")
    ?.skills ?? [];

/** The EXP from a level to the top of the skill, worked out from the cost rows of the package. */
const expToTop = (
  view: ReturnType<typeof viewOf>,
  index: number,
  level: number,
) =>
  view.expert.skills[index].costs
    .filter((cost) => cost.level > level)
    .reduce((sum, cost) => sum + cost.exp, 0);

describe("the skills that can start learning", () => {
  it("includes a skill whose next level waits for the total skill level", () => {
    const chief = cyrille({
      affinity: 40,
      advanced: true,
      skills: [7, 2, 4, 1],
    });
    const view = viewOf(chief);

    expect(skillCapOf(view, SKILLS.weaponMaster)).toBe(
      view.skillLevels[SKILLS.weaponMaster],
    );

    const weaponMaster = skillsToLearn(chief).find(
      (skill) => skill.index === SKILLS.weaponMaster,
    );
    expect(weaponMaster).toBeDefined();
    expect(weaponMaster?.level).toBe(4);
    expect(weaponMaster?.maxLevel).toBe(
      view.expert.skills[SKILLS.weaponMaster].maxLevel,
    );
    expect(weaponMaster?.room).toBe(expToTop(view, SKILLS.weaponMaster, 4));
  });

  it("includes a skill whose next level waits for a higher affinity level", () => {
    const chief = cyrille({
      affinity: 40,
      advanced: true,
      skills: [7, 1, 1, 1],
    });
    const view = viewOf(chief);

    expect(skillCapOf(view, SKILLS.entrapment)).toBe(7);

    const entrapment = skillsToLearn(chief).find(
      (skill) => skill.index === SKILLS.entrapment,
    );
    expect(entrapment?.level).toBe(7);
    expect(entrapment?.room).toBe(expToTop(view, SKILLS.entrapment, 7));
  });

  it("leaves out a skill that is not unlocked, because it is at level 0", () => {
    const chief = cyrille({ affinity: 10 });

    expect(viewOf(chief).skillLevels).toEqual([1, 0, 0, 0]);
    expect(skillsToLearn(chief).map((skill) => skill.index)).toEqual([
      SKILLS.entrapment,
    ]);
  });

  it("leaves out a skill at its top level, and an expert with no skill left to learn", () => {
    const maxed = cyrille({ affinity: 100, advanced: true });
    const view = viewOf(maxed);
    const topLevels = view.expert.skills.map((skill) => skill.maxLevel);
    const chief = cyrille({ affinity: 100, advanced: true, skills: topLevels });

    expect(viewOf(chief).skillLevels).toEqual(topLevels);
    expect(learningTargets(chief)).toEqual([]);
  });

  it("takes the EXP already held away from the room of the skill", () => {
    const chief = cyrille({
      affinity: 40,
      advanced: true,
      skills: [7, 2, 4, 1],
      skillExp: [0, 0, 1000, 0],
    });
    const view = viewOf(chief);
    const weaponMaster = skillsToLearn(chief).find(
      (skill) => skill.index === SKILLS.weaponMaster,
    );

    expect(weaponMaster?.held).toBe(1000);
    expect(weaponMaster?.room).toBe(
      expToTop(view, SKILLS.weaponMaster, 4) - 1000,
    );
  });

  it("leaves out an expert that is not recruited", () => {
    const chief: Playthrough = {
      ...veteranChief(),
      experts: { cyrille: { recruited: false, affinity: 40, advanced: true } },
    };

    expect(learningTargets(chief)).toEqual([]);
  });
});

describe("starting a session on a skill whose next level is locked", () => {
  it("starts the session and keeps it for that skill", () => {
    const chief = cyrille({
      affinity: 40,
      advanced: true,
      skills: [7, 2, 4, 1],
    });
    const started = new Date("2026-06-01T10:00:00Z");

    const next = startLearning(chief, {
      expertId: "cyrille",
      skillIndex: SKILLS.weaponMaster,
      session: sessions[0],
      startedAt: started,
      endsAt: new Date(started.getTime() + sessions[0].minutes * 60_000),
    });

    expect(learningJob(next)).toMatchObject({
      expertId: "cyrille",
      skillIndex: SKILLS.weaponMaster,
      minutes: sessions[0].minutes,
    });
  });
});
