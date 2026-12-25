"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { LuClipboardList } from "react-icons/lu";
import type { Playthrough } from "@/types/app";
import { useUrlTab } from "@/lib/hooks/useUrlTab";
import { PageHeader } from "@/comps/layout/PageHeader";
import { Button } from "@/comps/ui/Button";
import { Tabs } from "@/comps/ui/Tabs";
import { CharmsTab } from "./CharmsTab";
import { GearTab } from "./GearTab";

const tabIds = ["gear", "charms"] as const;

export function ChiefGearView({ chief }: { chief: Playthrough }) {
	const t = useTranslations("chiefGear.view");
	const tShared = useTranslations("chiefGear.shared");
	const [planOpen, setPlanOpen] = useState(false);
	const [tabId, setTabId] = useUrlTab(tabIds, "gear");

	return (
		<>
			<PageHeader
				wikiPage={tabId === "charms" ? "chiefCharms" : "chiefGear"}
				title={t("title")}
				subline={
					tabId === "gear"
						? t("gearSubline", { name: chief.name })
						: t("charmsSubline", { name: chief.name })
				}
			/>
			<Tabs
				label={t("tabsLabel")}
				tabs={[
					{ id: "gear", label: t("tabs.gear") },
					{ id: "charms", label: t("tabs.charms") },
				]}
				activeId={tabId}
				onChange={setTabId}
				actions={
					<Button
						variant="primary"
						className="max-lg:w-full"
						onClick={() => setPlanOpen(true)}
					>
						<LuClipboardList
							size={16}
							aria-hidden="true"
							className="max-[359px]:hidden"
						/>
						{tShared("plan")}
					</Button>
				}
			>
				{tabId === "gear" ? (
					<GearTab chief={chief} planOpen={planOpen} onPlanOpenChange={setPlanOpen} />
				) : (
					<CharmsTab chief={chief} planOpen={planOpen} onPlanOpenChange={setPlanOpen} />
				)}
			</Tabs>
		</>
	);
}
