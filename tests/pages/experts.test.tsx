import { afterEach, describe, expect, it } from "vitest";
import type { Playthrough } from "@/types/app";
import { ExpertsView } from "@/comps/experts/ExpertsView";
import { veteranChief } from "../storage/fixtures";
import { button, click, Live, mount, page, savedChief, seed, text, unmount } from "./harness";

afterEach(unmount);

const cyrille = (skills: number[]): Playthrough => ({
	...veteranChief(),
	experts: { cyrille: { recruited: true, affinity: 40, advanced: true, skills } },
});

const mountExperts = (chief: Playthrough) => {
	seed(chief);
	return mount(<Live>{(live) => <ExpertsView chief={live} />}</Live>);
};

const step = (verb: "Raise" | "Lower", skill: string) => button(`${verb} Cyrille ${skill} level`);

describe("Experts page skill rules", () => {
	it("takes away the raise button of a skill whose total skill level is not met", async () => {
		await mountExperts(cyrille([7, 2, 4, 1]));

		expect(step("Raise", "Weapon Master")).toBeUndefined();
		expect(text()).toContain("Level 5 needs a total skill level of 15. Now 14.");
	});

	it("opens the skill once another skill adds the total it needs", async () => {
		await mountExperts(cyrille([7, 2, 4, 1]));

		await click(step("Raise", "Ursa's Bane"));

		expect(step("Raise", "Weapon Master")).toBeDefined();
		expect(text()).not.toContain("Level 5 needs a total skill level of 15");
	});

	it("keeps a skill from dropping below the level another skill needs", async () => {
		await mountExperts(cyrille([7, 2, 4, 2]));
		await click(step("Raise", "Weapon Master"));

		expect(step("Lower", "Ursa's Bane")).toBeUndefined();
		expect(step("Lower", "Entrapment")).toBeUndefined();
		expect(step("Lower", "Weapon Master")).toBeDefined();
	});

	it("saves the level that the stepper reaches", async () => {
		await mountExperts(cyrille([7, 2, 4, 1]));
		await click(step("Raise", "Ursa's Bane"));

		expect(savedChief().experts?.cyrille.skills?.[3]).toBe(2);
	});

	it("shows an expert as one card in a grid of cards", async () => {
		await mountExperts(cyrille([1, 0, 0, 0]));
		const list = page().querySelector("ul.grid");

		expect(list).not.toBeNull();
		expect(list!.className).toContain("lg:grid-cols-2");
	});
});

describe("Experts page and an expert with no power in the package", () => {
	const justus = (): Playthrough => ({
		...veteranChief(),
		experts: {
			justus: { recruited: true, affinity: 30, advanced: true, skills: [3, 2, 1, 1] },
		},
	});

	const card = (name: string) =>
		[...page().querySelectorAll("li")].find(
			(item) => item.querySelector("h3")?.textContent === name
		)?.textContent ?? "";

	it("shows the power of Justus as Unknown and never as 0", async () => {
		await mountExperts(justus());

		expect(card("Justus")).toContain("Power Unknown");
		expect(card("Justus")).not.toContain("Power 0 of 0");
	});

	it("shows Max power Unknown on a Justus card that is not recruited", async () => {
		await mountExperts(veteranChief());

		expect(card("Justus")).toContain("Max power Unknown");
	});

	it("says how many recruited experts have no power in the power tile", async () => {
		await mountExperts(justus());

		expect(text()).toContain("Expert power now, recruited only, 1 unknown");
		expect(text()).toContain("Power at max, all 10, 1 unknown");
	});

	it("keeps the plain labels when every recruited expert has power", async () => {
		await mountExperts(cyrille([1, 1, 1, 1]));

		expect(text()).toContain("Expert power now, recruited only");
		expect(text()).not.toContain("recruited only, ");
	});

	it("marks the power gain of a plan with Justus as unknown instead of +0", async () => {
		await mountExperts({
			...justus(),
			expertsPlan: {
				goals: { justus: { affinity: 40 } },
				savedAt: "2026-06-01T00:00:00.000Z",
			},
		});

		await click(button("Plan"));

		expect(text()).toContain(
			"The package has no power for part of this plan, so the power gain is Unknown."
		);
		const row = [...page().querySelectorAll("tbody tr")].find((item) =>
			item.textContent?.startsWith("Justus")
		);
		expect(row?.lastElementChild?.textContent).toBe("Unknown");
	});
});

describe("Start learning on the Experts page", () => {
	const skillOptions = () =>
		[...page().querySelectorAll("select option")].map((option) => option.textContent ?? "");

	it("offers a skill whose next level is locked, as in the game", async () => {
		await mountExperts(cyrille([7, 2, 4, 1]));

		await click(button("Start learning"));

		const options = skillOptions();
		expect(options.some((option) => /^Weapon Master, level 4 of \d+$/.test(option))).toBe(true);
		expect(options.some((option) => /^Entrapment, level 7 of \d+$/.test(option))).toBe(true);
	});
});
