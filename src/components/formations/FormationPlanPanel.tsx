"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import type { FormationEventId, FormationPlanState, Playthrough } from "@/types/app";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import { DEPLOY_BOOSTS } from "@/service/bearCalcExport";
import { updateChiefById } from "@/service/chiefs";
import { ursasBaneCapacityOf } from "@/service/deploymentCapacity";
import {
	buildFormationPlan,
	MAX_JOINER_LIMIT,
	withFilledTroops,
	withFormationOptions,
} from "@/service/formations";
import { MAX_TIER, MIN_TIER } from "@/data/game/troops";
import { PetNumberField } from "@/comps/pets/PetNumberField";
import { Button } from "@/comps/ui/Button";
import { Card } from "@/comps/ui/Card";
import { Field } from "@/comps/ui/Field";
import { Note } from "@/comps/ui/Note";
import { SectionLabel } from "@/comps/ui/SectionLabel";
import { SegmentedControl } from "@/comps/ui/SegmentedControl";
import { Select } from "@/comps/ui/Select";
import { Switch } from "@/comps/ui/Switch";
import { useToast } from "@/comps/ui/Toast";
import { FormationCard } from "./FormationCard";
import { TroopCheckCard } from "./TroopCheckCard";

const TIERS = Array.from({ length: MAX_TIER - MIN_TIER + 1 }, (_, index) => MIN_TIER + index);

interface FormationPlanPanelProps {
	chief: Playthrough;
	eventId: FormationEventId;
}

export function FormationPlanPanel({ chief, eventId }: FormationPlanPanelProps) {
	const t = useTranslations("formations");
	const { updateData } = usePlaythrough();
	const showToast = useToast();
	const petLabelId = useId();
	const plan = buildFormationPlan(chief, eventId);
	const ursasBane = eventId === "bearTrap" ? ursasBaneCapacityOf(chief) : null;
	const petUnlocked = plan.snowApe > 0;

	const saveOptions = (
		change: Pick<
			FormationPlanState,
			"gemBoost" | "petBoost" | "minTier" | "joinerLimit" | "inputMode"
		>
	) =>
		updateData((data) =>
			updateChiefById(data, chief.id, (current) =>
				withFormationOptions(current, eventId, change)
			)
		);

	const fillTroops = () => {
		const before = chief;
		const saved = updateData((data) =>
			updateChiefById(data, chief.id, (current) => withFilledTroops(current, eventId))
		);
		if (saved === null) return;
		showToast({
			variant: "success",
			title: t("fill.doneTitle"),
			message: t("fill.done"),
			action: {
				label: t("fill.undo"),
				onAction: () => updateData((data) => updateChiefById(data, chief.id, () => before)),
			},
		});
	};

	return (
		<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
			<section className="flex flex-col gap-3">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<SectionLabel className="text-muted">{t("card.marchesTitle")}</SectionLabel>
					{eventId === "crazyJoe" && (
						<Button variant="secondary" onClick={fillTroops}>
							{t("fill.button")}
						</Button>
					)}
				</div>
				{eventId === "crazyJoe" && <p className="text-muted text-xs">{t("fill.hint")}</p>}
				<div className="grid gap-4 xl:grid-cols-2">
					{plan.formations.map((formation) => (
						<FormationCard
							key={formation.index}
							chief={chief}
							eventId={eventId}
							formation={formation}
							inputMode={plan.inputMode}
						/>
					))}
				</div>
			</section>
			<div className="order-first flex flex-col gap-4 lg:sticky lg:top-6 lg:order-none">
				<Card className="flex flex-col gap-4 p-4">
					<h2 className="font-semibold">{t("options.title")}</h2>
					<div className="flex flex-col gap-1.5">
						<span className="text-sm font-semibold">{t("options.inputMode")}</span>
						<SegmentedControl
							label={t("options.inputMode")}
							value={plan.inputMode}
							onChange={(inputMode) => saveOptions({ inputMode })}
							options={[
								{ id: "percent", label: t("options.inputPercent") },
								{ id: "quantity", label: t("options.inputQuantity") },
							]}
						/>
					</div>
					<Field label={t("options.gemBoost")}>
						<Select
							value={plan.gemBoost}
							onChange={(event) => saveOptions({ gemBoost: event.target.value })}
						>
							<option value="none">{t("options.gemBoostOff")}</option>
							{DEPLOY_BOOSTS.map((boost) => (
								<option key={boost.id} value={boost.id}>
									{t("options.gemBoostOption", {
										percent: `${formatNumber(Number(boost.id))}%`,
									})}
								</option>
							))}
						</Select>
					</Field>
					<div className="flex items-start justify-between gap-3">
						<div className="flex flex-col">
							<span id={petLabelId} className="font-semibold">
								{t("options.petBoost")}
							</span>
							<span className="text-muted text-xs">
								{petUnlocked ? t("options.petBoostHint") : t("options.petLocked")}
							</span>
						</div>
						<Switch
							checked={plan.petBoost}
							labelledBy={petLabelId}
							disabled={!petUnlocked}
							onChange={(checked) => saveOptions({ petBoost: checked })}
						/>
					</div>
					<Field label={t("options.minTier")}>
						<Select
							value={plan.minTier}
							onChange={(event) =>
								saveOptions({ minTier: Number(event.target.value) })
							}
						>
							{TIERS.map((tier) => (
								<option key={tier} value={tier}>
									{t("options.minTierOption", { tier: formatNumber(tier) })}
								</option>
							))}
						</Select>
					</Field>
					{eventId === "bearTrap" && (
						<div className="flex flex-col gap-1.5">
							<span className="text-sm font-semibold">
								{t("options.joinerLimit")}
							</span>
							<PetNumberField
								label={t("options.joinerLimit")}
								value={plan.joinerLimit}
								min={0}
								max={MAX_JOINER_LIMIT}
								step={1000}
								display={(value) => formatNumber(value)}
								onChange={(value) => saveOptions({ joinerLimit: value })}
							/>
							<span className="text-muted text-xs">
								{t("options.joinerLimitHint")}
							</span>
						</div>
					)}
					<p className="text-muted text-xs">
						{t("options.baseCapacity", { amount: formatNumber(plan.baseCapacity) })}
					</p>
				</Card>
				{ursasBane !== null && (
					<Note>
						{ursasBane > 0
							? t("options.expert", { amount: formatNumber(ursasBane) })
							: t("options.expertNone")}
					</Note>
				)}
				<TroopCheckCard plan={plan} />
			</div>
		</div>
	);
}
