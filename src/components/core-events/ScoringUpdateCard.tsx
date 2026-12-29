"use client";

import { useTranslations } from "next-intl";
import type { Playthrough } from "@/types/app";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import { updateChiefById } from "@/service/chiefs";
import { retiredSvsScoringOf, withUpdatedSvsScoring } from "@/service/svsScoring";
import { Button } from "@/comps/ui/Button";
import { Card } from "@/comps/ui/Card";
import { useToast } from "@/comps/ui/Toast";

/** Offered on State of Power while the chief still has counts saved on the retired score rows. */
export function ScoringUpdateCard({ chief }: { chief: Playthrough }) {
	const t = useTranslations("coreEvents.scoringUpdate");
	const showToast = useToast();
	const { updateData } = usePlaythrough();
	const { importedPages, manualCounts } = retiredSvsScoringOf(chief);

	const change = (update: (current: Playthrough) => Playthrough) =>
		updateData((data) => updateChiefById(data, chief.id, update));

	const handleUpdate = () => {
		const before = chief;
		if (!change(withUpdatedSvsScoring)) return;
		showToast({
			variant: "success",
			title: t("toastTitle"),
			message: t("toastMessage"),
			action: { label: t("undo"), onAction: () => change(() => before) },
		});
	};

	return (
		<Card className="flex flex-col gap-3 p-4">
			<div className="flex flex-col gap-1">
				<h2 className="font-semibold">{t("title")}</h2>
				<p className="text-muted">{t("description")}</p>
				{importedPages.length > 0 && (
					<p className="text-muted">
						{t("plans", {
							count: importedPages.length,
							amount: formatNumber(importedPages.length),
						})}
					</p>
				)}
				{manualCounts > 0 && (
					<p className="text-muted">
						{t("manual", { count: manualCounts, amount: formatNumber(manualCounts) })}
					</p>
				)}
			</div>
			<div>
				<Button onClick={handleUpdate}>{t("action")}</Button>
			</div>
		</Card>
	);
}
