import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChiefValues } from "@/types/app";
import { ChiefDialog } from "@/comps/chiefs/ChiefDialog";
import { emptyChief } from "../storage/fixtures";
import { button, click, mount, page, type, unmount } from "./harness";

afterEach(unmount);

const vipSwitch = () =>
	[...page().querySelectorAll<HTMLElement>('[role="switch"]')].find((element) =>
		document
			.getElementById(element.getAttribute("aria-labelledby") ?? "")
			?.textContent?.includes("Count VIP in bonuses")
	);

const nameField = () =>
	page().querySelector<HTMLInputElement>("input[type=text], input:not([type])");

const submitted = () => vi.fn<(values: ChiefValues) => void>();

describe("Chief dialog VIP switch", () => {
	it("is on for a new chief", async () => {
		await mount(<ChiefDialog open chief={null} onClose={() => {}} onSubmit={submitted()} />);

		expect(page().textContent).toContain("Count VIP in bonuses");
		expect(vipSwitch()?.getAttribute("aria-checked")).toBe("true");
	});

	it("saves the chief with VIP on when the switch is left alone", async () => {
		const onSubmit = submitted();
		await mount(<ChiefDialog open chief={null} onClose={() => {}} onSubmit={onSubmit} />);

		await type(nameField(), "Frost");
		await click(button("Create chief"));

		expect(onSubmit).toHaveBeenCalledOnce();
		expect(onSubmit.mock.calls[0][0].vipActive).toBe(true);
	});

	it("saves the chief with VIP off after the switch is turned off", async () => {
		const onSubmit = submitted();
		await mount(<ChiefDialog open chief={null} onClose={() => {}} onSubmit={onSubmit} />);

		await type(nameField(), "Frost");
		await click(vipSwitch());

		expect(vipSwitch()?.getAttribute("aria-checked")).toBe("false");

		await click(button("Create chief"));

		expect(onSubmit.mock.calls[0][0].vipActive).toBe(false);
	});

	it("shows a saved chief with VIP off as off, and one saved before the switch as on", async () => {
		await mount(
			<ChiefDialog
				open
				chief={{ ...emptyChief(), vipActive: false }}
				onClose={() => {}}
				onSubmit={submitted()}
			/>
		);

		expect(vipSwitch()?.getAttribute("aria-checked")).toBe("false");

		await unmount();
		await mount(
			<ChiefDialog open chief={emptyChief()} onClose={() => {}} onSubmit={submitted()} />
		);

		expect(vipSwitch()?.getAttribute("aria-checked")).toBe("true");
	});
});
