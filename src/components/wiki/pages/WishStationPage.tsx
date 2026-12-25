"use client";

import type { DevelopmentIndexTier, Wish } from "whiteout-survival-data";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import {
	clampDevelopmentIndex,
	developmentIndexOfChief,
	wishSigilsAt,
} from "@/service/wikiWishStation";
import { findBuildingById } from "@/data/game/buildings";
import { findItem } from "@/data/game/items";
import {
	allWishes,
	developmentIndexTiers,
	findShopSection,
	GENERAL_SHOP_ID,
	MAX_DEVELOPMENT_INDEX,
	MIN_DEVELOPMENT_INDEX,
	shopSections,
	WISH_SIGIL_CALCULATOR,
} from "@/data/game/wishStation";
import { CountInput } from "@/comps/troops/CountInput";
import { Button } from "@/comps/ui/Button";
import { Card } from "@/comps/ui/Card";
import { Field } from "@/comps/ui/Field";
import { ItemIcon } from "@/comps/ui/ItemIcon";
import { Select } from "@/comps/ui/Select";
import { StatTile } from "@/comps/ui/StatTile";
import { Switch } from "@/comps/ui/Switch";
import { ResponsiveTable } from "../parts/ResponsiveTable";
import { RecordItems, RecordSection } from "../records/RecordParts";
import { UnknownValue } from "../UnknownValue";
import { WikiPageShell } from "../WikiPageShell";

const WISH_SIGIL_ID = "wish-sigil";

const daysText = (days: number) => ({ count: days, amount: formatNumber(days) });

function WishesSection() {
	const t = useTranslations("wikiWishStation.wishes");

	const opensAfter = (wish: Wish) => {
		const after = wish.unlocks.afterWishes;
		return after
			? t("afterWishes", {
					from: formatNumber(after.from),
					to: formatNumber(after.to),
					...daysText(after.delayDays),
				})
			: t("fromStart");
	};

	return (
		<RecordSection
			title={t("title")}
			meta={t("count", { count: allWishes.length, amount: formatNumber(allWishes.length) })}
		>
			<ResponsiveTable
				label={t("table")}
				titleColumnId="wish"
				rows={allWishes}
				rowKey={(wish) => wish.id}
				columns={[
					{
						id: "wish",
						header: t("wish"),
						width: "18rem",
						render: (wish) => (
							<span className="flex flex-col gap-0.5">
								<span className="font-semibold">
									{t("name", {
										number: formatNumber(wish.number),
										name: wish.name,
									})}
								</span>
								<span className="text-muted text-xs font-normal">
									{wish.description}
								</span>
							</span>
						),
					},
					{ id: "task", header: t("task"), render: (wish) => wish.wish },
					{
						id: "unlocks",
						header: t("unlocks"),
						render: (wish) =>
							t("fireCrystal", {
								level: formatNumber(wish.unlocks.fireCrystalLevel),
							}),
					},
					{ id: "after", header: t("opensAfter"), render: opensAfter },
					{
						id: "rewards",
						header: t("rewards"),
						render: (wish) => <RecordItems items={wish.rewards} />,
					},
				]}
			/>
		</RecordSection>
	);
}

function ShopSection() {
	const t = useTranslations("wikiWishStation.shop");
	const [sectionId, setSectionId] = useState(GENERAL_SHOP_ID);
	const section = findShopSection(sectionId) ?? shopSections[0];
	const sigil = findItem(WISH_SIGIL_ID);
	const building = section.buildingId ? findBuildingById(section.buildingId) : undefined;

	return (
		<RecordSection title={t("title")}>
			<Card className="flex flex-col gap-4 p-4">
				<div className="max-w-xs">
					<Select
						aria-label={t("sectionLabel")}
						value={section.id}
						onChange={(event) => setSectionId(event.target.value)}
					>
						{shopSections.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					</Select>
				</div>
				<p className="text-muted">
					{section.refresh === "weekly" ? t("refreshWeekly") : t("refreshNever")}
					{building && ` ${t("buildingNote", { building: building.name })}`}
				</p>
			</Card>
			<ResponsiveTable
				label={t("table", { section: section.name })}
				titleColumnId="item"
				rows={section.entries}
				rowKey={(entry) => entry.itemId}
				columns={[
					{
						id: "item",
						header: t("item"),
						render: (entry) => {
							const item = findItem(entry.itemId);
							return (
								<span className="inline-flex items-center gap-2">
									<ItemIcon src={item?.img} size={24} />
									{item ? item.name : <UnknownValue />}
								</span>
							);
						},
					},
					{
						id: "cost",
						header: sigil?.name ?? t("cost"),
						numeric: true,
						render: (entry) => (
							<span className="inline-flex items-center gap-1.5">
								<ItemIcon src={sigil?.img} size={16} />
								{formatNumber(entry.sigilCost)}
							</span>
						),
					},
					{
						id: "limit",
						header: t("limit"),
						numeric: true,
						render: (entry) => formatNumber(entry.limit),
					},
				]}
			/>
		</RecordSection>
	);
}

function DevelopmentIndexSection() {
	const t = useTranslations("wikiWishStation.index");

	return (
		<RecordSection title={t("title")}>
			<p className="text-muted">{t("note")}</p>
			<ResponsiveTable<DevelopmentIndexTier>
				label={t("table")}
				titleColumnId="range"
				rows={developmentIndexTiers}
				rowKey={(tier) => tier.id}
				columns={[
					{
						id: "range",
						header: t("range"),
						width: "16rem",
						render: (tier) => tier.name,
					},
					{
						id: "rewards",
						header: t("rewards"),
						render: (tier) => <RecordItems items={tier.rewards} />,
					},
				]}
			/>
		</RecordSection>
	);
}

function SigilCalculator() {
	const t = useTranslations("wikiWishStation.calculator");
	const [developmentIndex, setDevelopmentIndex] = useState(MIN_DEVELOPMENT_INDEX);
	const [farmUnlocked, setFarmUnlocked] = useState(false);
	const { playthroughs, activePlaythrough } = usePlaythrough();
	const [chiefId, setChiefId] = useState<string | null>(null);
	const sourceChief =
		playthroughs.find((candidate) => candidate.id === chiefId) ?? activePlaythrough;
	const result = wishSigilsAt(developmentIndex, farmUnlocked);
	const { farmCollectionsPerDay, farmSigilsPerCollection } = WISH_SIGIL_CALCULATOR;

	const rangeText = ({ min, max }: { min: number; max: number }) =>
		min === max
			? formatNumber(min)
			: t("range", { min: formatNumber(min), max: formatNumber(max) });

	return (
		<RecordSection title={t("title")}>
			<Card className="flex flex-col gap-4 p-4">
				<p className="text-muted">{t("description")}</p>
				<div className="flex flex-wrap items-end gap-6">
					<label className="flex flex-col gap-1.5">
						<span className="font-medium">{t("index")}</span>
						<CountInput
							label={t("index")}
							value={developmentIndex}
							min={MIN_DEVELOPMENT_INDEX}
							max={MAX_DEVELOPMENT_INDEX}
							className="w-44"
							onCommit={(value) => setDevelopmentIndex(clampDevelopmentIndex(value))}
						/>
					</label>
					<div className="flex items-center gap-3">
						<Switch
							checked={farmUnlocked}
							onChange={setFarmUnlocked}
							label={t("farm")}
						/>
						<span>{t("farm")}</span>
					</div>
				</div>
				{sourceChief && (
					<div className="flex flex-wrap items-end gap-3">
						{playthroughs.length > 1 && (
							<div className="min-w-48">
								<Field label={t("chief")}>
									<Select
										value={sourceChief.id}
										onChange={(event) => setChiefId(event.target.value)}
									>
										{playthroughs.map((candidate) => (
											<option key={candidate.id} value={candidate.id}>
												{candidate.name}
											</option>
										))}
									</Select>
								</Field>
							</div>
						)}
						<Button
							variant="secondary"
							onClick={() =>
								setDevelopmentIndex(developmentIndexOfChief(sourceChief))
							}
						>
							{t("load", { name: sourceChief.name })}
						</Button>
					</div>
				)}
				<div className="grid gap-3 sm:grid-cols-2">
					<StatTile value={rangeText(result.perDay)} label={t("perDay")} emphasis />
					<StatTile value={rangeText(result.perWeek)} label={t("perWeek")} />
				</div>
				<ul className="text-muted flex flex-col gap-1">
					{result.tier && <li>{t("tier", { name: result.tier.name })}</li>}
					<li>
						{t("fromIndex", { amount: formatNumber(result.developmentIndexPerDay) })}
					</li>
					{farmUnlocked && (
						<li>{t("fromFarm", { range: rangeText(result.farmPerDay) })}</li>
					)}
					<li>
						{t("farmNote", {
							collections: formatNumber(farmCollectionsPerDay),
							min: formatNumber(farmSigilsPerCollection.min),
							max: formatNumber(farmSigilsPerCollection.max),
						})}
					</li>
				</ul>
			</Card>
		</RecordSection>
	);
}

export function WishStationPage() {
	const t = useTranslations("wikiWishStation");

	return (
		<WikiPageShell
			id="wishStation"
			line={t("line", {
				wishes: formatNumber(allWishes.length),
				sections: formatNumber(shopSections.length),
			})}
		>
			<WishesSection />
			<ShopSection />
			<DevelopmentIndexSection />
			<SigilCalculator />
		</WikiPageShell>
	);
}
