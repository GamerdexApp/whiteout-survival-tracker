"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { LuDownload } from "react-icons/lu";
import type { BearExportState, TroopId } from "@/types/app";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import {
	bearCalcHeroCount,
	bearCalcOptionsOf,
	bearCalcPetNames,
	bearCalcProfileOf,
	DEPLOY_BOOSTS,
	downloadBearCalcFile,
	MINISTER_POSTS,
	MINISTERS,
	ownedHeroesOfType,
	withBearExport,
} from "@/service/bearCalcExport";
import type { BearCalcProfile, DeployBoostChoice, MinisterChoice } from "@/service/bearCalcExport";
import { gearSetsOfType, gearStatsOf, pickedGearSet } from "@/service/bearCalcGear";
import { formatBuffValue } from "@/service/bonuses";
import { updateChiefById } from "@/service/chiefs";
import { TROOP_IDS } from "@/service/troops";
import { appointmentNameOf } from "@/data/game/castleAppointments";
import { findItem } from "@/data/game/items";
import { allTroops } from "@/data/game/troops";
import { Button } from "@/comps/ui/Button";
import { Card } from "@/comps/ui/Card";
import { Field } from "@/comps/ui/Field";
import { Note } from "@/comps/ui/Note";
import { SectionLabel } from "@/comps/ui/SectionLabel";
import { Select } from "@/comps/ui/Select";
import { useToast } from "@/comps/ui/Toast";

const TIER_KEYS = {
	infantry: "inf_tier",
	lancer: "lan_tier",
	marksman: "mar_tier",
} as const;

const troopName = (troopId: TroopId) =>
	allTroops.find((troop) => troop.id === troopId)?.name ?? troopId;

const tierOf = (profile: BearCalcProfile, troopId: keyof typeof TIER_KEYS) =>
	profile[TIER_KEYS[troopId]];

export function WosNerdsExportTab() {
	const { playthroughs: chiefs, activePlaythrough, updateData } = usePlaythrough();
	const t = useTranslations("settings.wosNerds");
	const showToast = useToast();
	const [chosenId, setChosenId] = useState(activePlaythrough?.id);
	const chief = chiefs.find((item) => item.id === chosenId) ?? chiefs.at(0);
	if (!chief) return <Note>{t("noChief")}</Note>;

	const options = bearCalcOptionsOf(chief);
	const { starters, gearSets, minister, deployBoost } = options;
	const profile = bearCalcProfileOf(chief, options);
	const save = (change: BearExportState) =>
		updateData((data) =>
			updateChiefById(data, chief.id, (current) => withBearExport(current, change))
		);
	const pets = bearCalcPetNames(profile);
	const starterNames = Object.entries(profile.roster)
		.filter(([, entry]) => entry.active_starter)
		.map(([name]) => name);

	const ministerLabel = (choice: MinisterChoice) => {
		if (choice === "none") return t("none");
		const post = MINISTER_POSTS[choice];
		return t(post.supreme ? "ministerSupreme" : "ministerRegular", {
			name: appointmentNameOf(post.appointmentId),
		});
	};
	const boostLabel = (choice: DeployBoostChoice) => {
		const boost = DEPLOY_BOOSTS.find((item) => item.id === choice);
		return boost ? (findItem(boost.itemId)?.name ?? boost.itemId) : t("none");
	};

	const pickStarter = (troopId: TroopId, heroId: string) =>
		save({ starters: { [troopId]: heroId || null } });

	const pickGearSet = (troopId: TroopId, setId: string) =>
		save({ gearSets: { [troopId]: setId || null } });

	const gearValue = (troopId: TroopId) => {
		const set = pickedGearSet(chief, gearSets, troopId);
		if (!set) return t("none");
		const gear = gearStatsOf(set);
		return t("gearValue", {
			lethality: formatBuffValue(gear.lethality, "percent"),
			attack: formatBuffValue(gear.attack, "percent"),
		});
	};

	const download = () => {
		showToast({
			variant: "success",
			title: t("downloaded"),
			message: downloadBearCalcFile(profile),
		});
	};

	return (
		<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
			<div className="flex flex-col gap-6">
				<p className="text-muted">{t("description")}</p>
				{chiefs.length > 1 && (
					<Field label={t("chief")}>
						<Select
							value={chief.id}
							onChange={(event) => setChosenId(event.target.value)}
						>
							{chiefs.map((item) => (
								<option key={item.id} value={item.id}>
									{item.name}
								</option>
							))}
						</Select>
					</Field>
				)}
				<section className="flex flex-col gap-3">
					<SectionLabel className="text-muted">{t("startersTitle")}</SectionLabel>
					<div className="grid gap-4 sm:grid-cols-3">
						{TROOP_IDS.map((troopId) => (
							<Field key={troopId} label={t("starter", { type: troopName(troopId) })}>
								<Select
									value={starters[troopId] ?? ""}
									onChange={(event) => pickStarter(troopId, event.target.value)}
								>
									<option value="">{t("none")}</option>
									{ownedHeroesOfType(chief, troopId).map((view) => (
										<option key={view.hero.id} value={view.hero.id}>
											{view.hero.name}
										</option>
									))}
								</Select>
							</Field>
						))}
					</div>
				</section>
				<section className="flex flex-col gap-3">
					<SectionLabel className="text-muted">{t("gearTitle")}</SectionLabel>
					<div className="grid gap-4 sm:grid-cols-3">
						{TROOP_IDS.map((troopId) => (
							<Field key={troopId} label={t("gearSet", { type: troopName(troopId) })}>
								<Select
									value={gearSets[troopId] ?? ""}
									onChange={(event) => pickGearSet(troopId, event.target.value)}
								>
									<option value="">{t("none")}</option>
									{gearSetsOfType(chief, troopId).map((set) => (
										<option key={set.id} value={set.id}>
											{set.name}
										</option>
									))}
								</Select>
							</Field>
						))}
					</div>
				</section>
				<section className="flex flex-col gap-3">
					<SectionLabel className="text-muted">{t("buffsTitle")}</SectionLabel>
					<div className="grid gap-4 sm:grid-cols-2">
						<Field label={t("minister")}>
							<Select
								value={minister}
								onChange={(event) => save({ minister: event.target.value })}
							>
								{(["none", ...MINISTERS] as const).map((choice) => (
									<option key={choice} value={choice}>
										{ministerLabel(choice)}
									</option>
								))}
							</Select>
						</Field>
						<Field label={t("deployBoost")}>
							<Select
								value={deployBoost}
								onChange={(event) => save({ deployBoost: event.target.value })}
							>
								{(["none", ...DEPLOY_BOOSTS.map((boost) => boost.id)] as const).map(
									(choice) => (
										<option key={choice} value={choice}>
											{boostLabel(choice)}
										</option>
									)
								)}
							</Select>
						</Field>
					</div>
				</section>
			</div>
			<div className="flex flex-col gap-4 lg:sticky lg:top-6">
				<Card className="flex flex-col gap-3 p-4">
					<h2 className="font-semibold">{t("summaryTitle")}</h2>
					<dl className="flex flex-col gap-2">
						<Row label={t("heroes")} value={formatNumber(bearCalcHeroCount(profile))} />
						<Row
							label={t("starterHeroes")}
							value={starterNames.length > 0 ? starterNames.join(", ") : t("none")}
						/>
						<Row
							label={t("squadSize")}
							value={
								profile.base_squad_size === undefined
									? t("none")
									: formatNumber(profile.base_squad_size)
							}
						/>
						<Row
							label={t("lethality")}
							value={formatBuffValue(
								profile.base_stats.AllTroopsLethality * 100,
								"percent"
							)}
						/>
						<Row
							label={t("attack")}
							value={formatBuffValue(
								profile.base_stats.AllTroopsAttack * 100,
								"percent"
							)}
						/>
						{TROOP_IDS.map((troopId) => (
							<Row
								key={troopId}
								label={t("troops", { type: troopName(troopId) })}
								value={tierOf(profile, troopId) ?? t("none")}
							/>
						))}
						{TROOP_IDS.map((troopId) => (
							<Row
								key={troopId}
								label={t("gear", { type: troopName(troopId) })}
								value={gearValue(troopId)}
							/>
						))}
						<Row
							label={t("pets")}
							value={pets.length > 0 ? pets.join(", ") : t("none")}
						/>
						<Row label={t("minister")} value={ministerLabel(minister)} />
						<Row label={t("deployBoost")} value={boostLabel(deployBoost)} />
					</dl>
				</Card>
				<Note title={t("missingTitle")}>{t("missing")}</Note>
				<div>
					<Button variant="primary" onClick={download}>
						<LuDownload size={16} aria-hidden="true" />
						{t("download")}
					</Button>
				</div>
			</div>
		</div>
	);
}

function Row({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex items-baseline justify-between gap-4">
			<dt className="text-muted">{label}</dt>
			<dd className="text-end font-mono">{value}</dd>
		</div>
	);
}
