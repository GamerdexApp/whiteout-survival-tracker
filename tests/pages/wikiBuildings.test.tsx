import { afterEach, describe, expect, it } from "vitest";
import { BuildingsPage } from "@/comps/wiki/pages/BuildingsPage";
import { mount, page, unmount } from "./harness";

afterEach(unmount);

const facilityCard = (name: string) =>
	[...page().querySelectorAll("li")].find(
		(item) => item.querySelector("h3")?.textContent === name
	);

describe("Buildings wiki page facilities", () => {
	it("shows the Furnace level at which a facility unlocks", async () => {
		await mount(<BuildingsPage />);

		expect(facilityCard("Hero Hall")?.textContent).toContain("Unlocks at Furnace level 4");
	});

	it("shows Unknown for a facility that has no unlock level", async () => {
		await mount(<BuildingsPage />);

		const monument = facilityCard("Monument");
		expect(monument).toBeDefined();
		expect(monument?.textContent).toContain("Unknown");
		expect(monument?.textContent).not.toContain("Unlocks at Furnace level");
	});

	it("shows the power of a facility, and Unknown for one that has no power in the package", async () => {
		await mount(<BuildingsPage />);

		expect(facilityCard("Hero Hall")?.textContent).toContain("Power 50");
		expect(facilityCard("Monument")?.textContent).toContain("Power 100");
		expect(facilityCard("Suggestion Box")?.textContent).toContain("Power Unknown");
	});
});
