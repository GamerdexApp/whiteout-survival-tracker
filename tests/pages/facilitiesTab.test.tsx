import { afterEach, describe, expect, it } from "vitest";
import { FacilitiesTab } from "@/comps/buildings/FacilitiesTab";
import { emptyChief } from "../storage/fixtures";
import { Live, mount, page, seed, unmount } from "./harness";

afterEach(unmount);

const card = (name: string) =>
	[...page().querySelectorAll("li")].find(
		(item) => item.querySelector("h3")?.textContent === name
	)?.textContent ?? "";

const mountTab = async (furnaceLevel?: string) => {
	seed({
		...emptyChief(),
		...(furnaceLevel ? { buildings: { furnace: { level: furnaceLevel } } } : {}),
	});
	await mount(<Live>{(live) => <FacilitiesTab chief={live} />}</Live>);
};

describe("Facilities tab", () => {
	it("shows the power of each facility", async () => {
		await mountTab();

		expect(card("Hero Hall")).toContain("Power50");
		expect(card("Arena")).toContain("Power100");
		expect(card("Suggestion Box")).toContain("PowerUnknown");
	});

	it("shows Unknown for the unlock level of the Monument and never the word undefined", async () => {
		await mountTab();

		expect(card("Monument")).toContain("Unknown");
		expect(card("Monument")).not.toContain("undefined");
		expect(page().textContent).not.toContain("undefined");
	});

	it("leaves the Monument unlocked at any Furnace level, because it has no gate", async () => {
		await mountTab();

		const monumentSwitch = [...page().querySelectorAll("li")]
			.find((item) => item.querySelector("h3")?.textContent === "Monument")
			?.querySelector("[role=switch], input[type=checkbox]") as HTMLButtonElement | null;

		expect(monumentSwitch).not.toBeNull();
		expect(monumentSwitch?.hasAttribute("disabled")).toBe(false);
	});

	it("keeps a facility locked until the Furnace reaches its level", async () => {
		await mountTab();

		expect(card("Hero Hall")).toContain("Requires Furnace 4");

		await unmount();
		await mountTab("4");

		expect(card("Hero Hall")).toContain("Unlocks at Furnace 4");
	});
});
