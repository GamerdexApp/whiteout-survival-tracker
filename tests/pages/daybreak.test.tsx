import { afterEach, describe, expect, it } from "vitest";
import { DaybreakView } from "@/comps/daybreak/DaybreakView";
import { emptyChief, withInventory } from "../storage/fixtures";
import { button, click, field, mount, page, savedChief, seed, type, unmount } from "./harness";

afterEach(unmount);

describe("Daybreak Island page", () => {
	it("sets the Life Essence count in the same inventory as the Resources page", async () => {
		const chief = emptyChief();
		seed(chief);
		await mount(<DaybreakView chief={chief} />);

		await type(field("Life Essence owned"), "1234567");

		expect(savedChief().inventory).toEqual({ "life-essence": 1_234_567 });
	});

	it("shows the count already saved", async () => {
		const chief = withInventory(emptyChief(), { "life-essence": 4200 });
		seed(chief);
		await mount(<DaybreakView chief={chief} />);

		expect(field("Life Essence owned")?.value).toBe("4,200");
	});

	it("shows the Timbermill card between the Lumber Camp and the Tree of Life", async () => {
		const chief = emptyChief();
		seed(chief);
		await mount(<DaybreakView chief={chief} />);

		const titles = [...page().querySelectorAll("h2")].map((heading) => heading.textContent);
		const camp = titles.indexOf("Lumber Camp");

		expect(titles.slice(camp, camp + 3)).toEqual(["Lumber Camp", "Timbermill", "Tree of Life"]);
		expect(
			page().querySelector('img[src="/images/daybreak-island/lumber-camp.png"]')
		).not.toBeNull();
		expect(
			page().querySelector('img[src="/images/daybreak-island/timbermill.png"]')
		).not.toBeNull();
	});

	it("saves that the Timbermill is owned once the island is unlocked", async () => {
		const chief = { ...emptyChief(), buildings: { furnace: { level: "19" } } };
		seed(chief);
		await mount(<DaybreakView chief={chief} />);

		await click(button("Timbermill owned"));

		expect(savedChief().daybreak?.decorations?.timbermill).toEqual({ owned: true });
	});
});
