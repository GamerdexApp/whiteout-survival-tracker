import { afterEach, describe, expect, it } from "vitest";
import { HeroesPage } from "@/comps/wiki/pages/HeroesPage";
import { mount, page, unmount } from "./harness";

afterEach(unmount);

const levelsTable = () =>
	[...page().querySelectorAll("table")].find((table) =>
		table.textContent?.includes("Troop capacity")
	);

const rowOf = (table: Element, level: number) =>
	[...table.querySelectorAll("tbody tr")].find((row) =>
		row.textContent?.startsWith(`Level ${level}`)
	);

describe("Hero levels on the Heroes wiki page", () => {
	it("has a Troop capacity column next to Power", async () => {
		await mount(<HeroesPage recordId="smith" />);

		const headers = [...levelsTable()!.querySelectorAll("thead th")].map((cell) =>
			cell.textContent?.trim()
		);

		expect(headers.slice(-2)).toEqual(["Power", "Troop capacity"]);
	});

	it("shows the troop capacity of each level, from 65 at level 1 to 13,470 at level 80", async () => {
		await mount(<HeroesPage recordId="smith" />);

		const table = levelsTable()!;

		expect(rowOf(table, 1)?.lastElementChild?.textContent).toBe("65");
		expect(rowOf(table, 25)?.lastElementChild?.textContent).toBe("3,670");
		expect(rowOf(table, 80)?.lastElementChild?.textContent).toBe("13,470");
	});

	it("shows the same troop capacity for a Legendary hero, because every hero shares the table", async () => {
		await mount(<HeroesPage recordId="natalia" />);

		expect(rowOf(levelsTable()!, 80)?.lastElementChild?.textContent).toBe("13,470");
	});
});
