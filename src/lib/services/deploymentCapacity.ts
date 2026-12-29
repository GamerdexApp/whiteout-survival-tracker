import type { Playthrough } from "@/types/app";
import { findExpert } from "@/data/game/experts";
import { findPet } from "@/data/game/pets";
import { chiefBuffs } from "./bonuses";
import { buildExpertViews } from "./experts";
import { buildPetView, skillValueOf } from "./pets";

const URSA_EXPERT_ID = "cyrille";
const URSA_SKILL_NAME = "Ursa's Bane";
const URSA_PROGRESSION = "Deployment Capacity";
const SNOW_APE_ID = "snow-ape";

/** The Deployment Capacity of the chief from the Bonuses page. It holds no hero. */
export const baseDeploymentCapacityOf = (chief: Playthrough) =>
  chiefBuffs(chief).categories.find(
    (category) =>
      category.statKey === "troops-deployment-capacity" &&
      category.unit === "flat",
  )?.total ?? 0;

/**
 * The Deployment Capacity that the Cyrille skill Ursa's Bane adds in Bear Hunt and Bear Trap.
 * It is 0 when Cyrille is not recruited or the skill is not unlocked.
 */
export const ursasBaneCapacityOf = (chief: Playthrough) => {
  const view = buildExpertViews(chief).find(
    (item) => item.expert.id === URSA_EXPERT_ID,
  );
  if (!view?.recruited) return 0;
  const index = view.expert.skills.findIndex(
    (skill) => skill.name === URSA_SKILL_NAME,
  );
  const skillLevel = view.skillLevels[index];
  if (index < 0 || skillLevel < 1) return 0;
  return (
    findExpert(URSA_EXPERT_ID)?.skills[index].progressions?.find(
      (progression) => progression.label === URSA_PROGRESSION,
    )?.values[skillLevel - 1] ?? 0
  );
};

/** The Squad Capacity of the Snow Ape skill at its tier. It is 0 when the pet is not unlocked. */
export const snowApeCapacityOf = (chief: Playthrough) => {
  const pet = findPet(SNOW_APE_ID);
  const view = pet ? buildPetView(chief, pet) : undefined;
  return view?.unlocked ? skillValueOf(view) : 0;
};
