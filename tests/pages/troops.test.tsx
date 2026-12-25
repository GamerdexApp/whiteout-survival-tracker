import { afterEach, describe, expect, it } from "vitest";
import { buildTroopViews } from "@/service/troops";
import { TroopsView } from "@/comps/troops/TroopsView";
import { emptyChief } from "../storage/fixtures";
import { mount, page, seed, unmount } from "./harness";

afterEach(unmount);

describe("Troops page tiers", () => {
	it("gives every tier of every troop type the icon of the package", () => {
		for (const view of buildTroopViews(emptyChief())) {
			expect(view.tiers.map((tier) => tier.img)).toEqual(
				view.tiers.map((tier) => `/images/troops/${view.id}/${view.id}-t${tier.tier}.png`)
			);
		}
	});

	it("shows the icon of each tier next to its label", async () => {
		const chief = emptyChief();
		seed(chief);
		await mount(<TroopsView chief={chief} />);

		const tierOne = [...page().querySelectorAll("li")].find((row) =>
			row.textContent?.includes("T1")
		);

		expect(
			tierOne?.querySelector('img[src="/images/troops/infantry/infantry-t1.png"]')
		).not.toBeNull();
	});
});
