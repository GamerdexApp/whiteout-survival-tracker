"use client";

import { useTranslations } from "next-intl";
import type { FormationEventId, FormationInputMode, Playthrough, TroopId } from "@/types/app";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import { ownedHeroesOfType } from "@/service/bearCalcExport";
import { updateChiefById } from "@/service/chiefs";
import {
	isJoiner,
	MAX_PERCENT,
	withFormationHero,
	withFormationName,
	withFormationPercent,
	withFormationQuantity,
} from "@/service/formations";
import type { FormationView } from "@/service/formations";
import { MAX_TROOPS, TROOP_IDS } from "@/service/troops";
import { allTroops } from "@/data/game/troops";
import { PetNumberField } from "@/comps/pets/PetNumberField";
import { Card } from "@/comps/ui/Card";
import { Field } from "@/comps/ui/Field";
import { Input } from "@/comps/ui/Input";
import { SectionLabel } from "@/comps/ui/SectionLabel";
import { Select } from "@/comps/ui/Select";

const troopName = (troopId: TroopId) =>
	allTroops.find((troop) => troop.id === troopId)?.name ?? troopId;

interface FormationCardProps {
	chief: Playthrough;
	eventId: FormationEventId;
	formation: FormationView;
	inputMode: FormationInputMode;
}

export function FormationCard({ chief, eventId, formation, inputMode }: FormationCardProps) {
	const t = useTranslations("formations.card");
	const { updateData } = usePlaythrough();
	const number = formatNumber(formation.index + 1);
	const complete = formation.percentTotal === MAX_PERCENT;
	const roleLabel = formation.heroesOnly
		? t("rally")
		: eventId === "bearTrap"
			? t(isJoiner(formation.index) ? "joiner" : "lead")
			: null;

	const amountLabel = (troopId: TroopId) =>
		t(inputMode === "percent" ? "share" : "quantity", { type: troopName(troopId) });

	const save = (change: (current: Playthrough) => Playthrough) =>
		updateData((data) => updateChiefById(data, chief.id, change));

	return (
		<Card className="flex flex-col gap-4 p-4">
			<div className="flex items-baseline justify-between gap-3">
				<h3 className="font-semibold">{formation.name ?? t("title", { number })}</h3>
				{roleLabel && <SectionLabel className="text-muted">{roleLabel}</SectionLabel>}
			</div>
			<Field label={t("name")}>
				<Input
					value={formation.name ?? ""}
					placeholder={t("namePlaceholder", { number })}
					maxLength={40}
					onChange={(event) =>
						save((current) =>
							withFormationName(current, eventId, formation.index, event.target.value)
						)
					}
				/>
			</Field>
			<div className="flex flex-col gap-3">
				{TROOP_IDS.map((troopId) => (
					<div
						key={troopId}
						className={`grid gap-2 ${formation.heroesOnly ? "" : "sm:grid-cols-2"}`}
					>
						<Field label={t("hero", { type: troopName(troopId) })}>
							<Select
								value={formation.heroes[troopId] ?? ""}
								onChange={(event) =>
									save((current) =>
										withFormationHero(
											current,
											eventId,
											formation.index,
											troopId,
											event.target.value || null
										)
									)
								}
							>
								<option value="">{t("none")}</option>
								{ownedHeroesOfType(chief, troopId).map((view) => (
									<option key={view.hero.id} value={view.hero.id}>
										{view.hero.name}
									</option>
								))}
							</Select>
						</Field>
						{!formation.heroesOnly && (
							<div className="flex flex-col gap-1.5">
								<span className="text-sm font-semibold">
									{amountLabel(troopId)}
								</span>
								{inputMode === "percent" ? (
									<PetNumberField
										label={amountLabel(troopId)}
										value={formation.percents[troopId]}
										min={0}
										max={MAX_PERCENT}
										step={1}
										suffix="%"
										display={(value) => formatNumber(value)}
										onChange={(value) =>
											save((current) =>
												withFormationPercent(
													current,
													eventId,
													formation.index,
													troopId,
													value
												)
											)
										}
									/>
								) : (
									<PetNumberField
										label={amountLabel(troopId)}
										value={formation.quantities[troopId]}
										min={0}
										max={MAX_TROOPS}
										step={1000}
										display={(value) => formatNumber(value)}
										onChange={(value) =>
											save((current) =>
												withFormationQuantity(
													current,
													eventId,
													formation.index,
													troopId,
													value
												)
											)
										}
									/>
								)}
							</div>
						)}
					</div>
				))}
			</div>
			{formation.heroesOnly ? (
				<p className="text-muted border-line border-t-[1.5px] pt-3 text-sm">
					{t("rallyHint")}
				</p>
			) : (
				<>
					{inputMode === "percent" ? (
						<p className={`font-mono text-xs ${complete ? "text-muted" : "text-warn"}`}>
							{complete
								? t("total", { total: `${formatNumber(formation.percentTotal)}%` })
								: t("totalWrong", {
										total: `${formatNumber(formation.percentTotal)}%`,
									})}
						</p>
					) : (
						<p
							className={`font-mono text-xs ${formation.overSquad ? "text-warn" : "text-muted"}`}
						>
							{t(formation.overSquad ? "overSquad" : "troopTotal", {
								total: formatNumber(formation.troopTotal),
								size: formatNumber(formation.squadSize),
							})}
						</p>
					)}
					<dl className="border-line flex flex-col gap-1 border-t-[1.5px] pt-3 text-sm">
						<div className="flex justify-between gap-3">
							<dt className="text-muted">{t("squad")}</dt>
							<dd className="font-mono">
								{formation.limited && (
									<span className="text-muted me-2 text-xs">{t("limited")}</span>
								)}
								{formatNumber(formation.squadSize)}
							</dd>
						</div>
						{inputMode === "percent" &&
							TROOP_IDS.map((troopId) => (
								<div key={troopId} className="flex justify-between gap-3">
									<dt className="text-muted">{troopName(troopId)}</dt>
									<dd className="font-mono">
										{formatNumber(formation.troops[troopId])}
									</dd>
								</div>
							))}
					</dl>
				</>
			)}
		</Card>
	);
}
