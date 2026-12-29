"use client";

import { useTranslations } from "next-intl";
import type { FormationEventId, Playthrough } from "@/types/app";
import { useUrlTab } from "@/lib/hooks/useUrlTab";
import { FORMATION_EVENTS } from "@/service/formations";
import { PageHeader } from "@/comps/layout/PageHeader";
import { Tabs } from "@/comps/ui/Tabs";
import { FormationPlanPanel } from "./FormationPlanPanel";

export function FormationsView({ chief }: { chief: Playthrough }) {
	const t = useTranslations("formations.page");
	const [activeTab, setActiveTab] = useUrlTab<FormationEventId>(FORMATION_EVENTS, "bearTrap");

	return (
		<>
			<PageHeader title={t("title")} subline={t("subline")} />
			<Tabs
				label={t("tabsLabel")}
				tabs={FORMATION_EVENTS.map((id) => ({ id, label: t(`tabs.${id}`) }))}
				activeId={activeTab}
				onChange={setActiveTab}
			>
				<FormationPlanPanel key={activeTab} chief={chief} eventId={activeTab} />
			</Tabs>
		</>
	);
}
