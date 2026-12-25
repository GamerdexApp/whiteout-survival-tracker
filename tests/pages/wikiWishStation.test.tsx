import { afterEach, describe, expect, it } from "vitest";
import { act } from "react";
import { WishStationPage } from "@/comps/wiki/pages/WishStationPage";
import { emptyChief } from "../storage/fixtures";
import { button, click, mount, page, seed, text, unmount } from "./harness";

afterEach(unmount);

const choose = async (label: string, value: string) => {
	const select = page().querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!;
	await act(async () => {
		Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!.call(
			select,
			value
		);
		select.dispatchEvent(new Event("change", { bubbles: true }));
	});
};

describe("Wish Station wiki page", () => {
	it("lists the Wishes with their task and when they open", async () => {
		await mount(<WishStationPage />);

		expect(text()).toContain("10. Capturing Beautiful Music");
		expect(text()).toContain("Build a Vinyl Shop");
		expect(text()).toContain("Wishes 4 to 7, 3 days later");
		expect(text()).toContain("From the start");
	});

	it("shows the General Shop first and switches to a building section", async () => {
		await mount(<WishStationPage />);

		expect(text()).toContain("The limits come back every week.");
		expect(text()).toContain("Design Plans");

		await choose("Shop section", "the-bakery");

		expect(text()).toContain("Blueprint");
		expect(text()).toContain("Proofing Cabinet");
		expect(text()).not.toContain("The limits come back every week.");
	});

	it("shows the six Development Index reward tiers", async () => {
		await mount(<WishStationPage />);

		expect(text()).toContain("1 to 2,000,000");
		expect(text()).toContain("4,000,001 to 9,999,999");
	});

	it("adds the Farm range to the Wish Sigils each day when the Farm is unlocked", async () => {
		await mount(<WishStationPage />);

		expect(text()).toContain("1,600Each day");

		await click(page().querySelector("button[role=switch][aria-label='Farm unlocked']"));

		expect(text()).toContain("2,400 to 3,200Each day");
		expect(text()).toContain("16,800 to 22,400Each week");
	});
});

describe("Wish Station calculator and the current chief", () => {
	it("has no load button when there is no chief", async () => {
		localStorage.clear();
		await mount(<WishStationPage />);

		expect(button(/^Load from/)).toBeUndefined();
	});

	it("loads the Development Index of the current chief", async () => {
		seed({ ...emptyChief(), name: "Frost", buildings: { furnace: { level: "3" } } });
		await mount(<WishStationPage />);

		expect(button("Load from Frost")).toBeDefined();
		await click(button("Load from Frost"));

		expect(
			page().querySelector<HTMLInputElement>("input[aria-label='Development Index']")?.value
		).toBe("3,000");
	});
});
