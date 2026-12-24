"use client";

import { useTranslations } from "next-intl";
import type { Playthrough } from "@/types/app";
import { usePlaythrough } from "@/lib/contexts/PlaythroughContext";
import { formatNumber } from "@/lib/format";
import { isFacilityUnlocked, withFacilityBuilt } from "@/service/buildings";
import { updateChiefById } from "@/service/chiefs";
import { allFacilities } from "@/data/game/buildings";
import { Card } from "@/comps/ui/Card";
import { StatTile } from "@/comps/ui/StatTile";
import { Switch } from "@/comps/ui/Switch";

export function FacilitiesTab({ chief }: { chief: Playthrough }) {
	const t = useTranslations("buildings");
	const { updateData } = usePlaythrough();
	const facilities = allFacilities.map((facility) => {
		const built = chief.facilities?.[facility.id]?.built === true;
		const unlocked = isFacilityUnlocked(chief, facility);
		return { facility, built, unlocked };
	});
	const builtCount = facilities.filter((item) => item.built).length;
	const unlockedCount = facilities.filter((item) => item.unlocked).length;

	const total = formatNumber(facilities.length);

	return (
		<>
			<p className="text-muted">{t("facilities.intro")}</p>
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
				<StatTile
					value={t("ofTotal", { count: formatNumber(builtCount), total })}
					label={t("facilities.builtLabel")}
					emphasis
				/>
				<StatTile
					value={t("ofTotal", { count: formatNumber(unlockedCount), total })}
					label={t("facilities.unlockedLabel")}
				/>
			</div>
			<ul className="gap-4 md:columns-2 xl:columns-3">
				{facilities.map(({ facility, built, unlocked }) => {
					const locked = !built && !unlocked;
					return (
						<li key={facility.id} className="mb-4 break-inside-avoid">
							<Card dimmed={locked} className="flex flex-col gap-3 p-4">
								<div className="flex items-center gap-3">
									<img
										src={facility.img}
										alt=""
										width={40}
										height={40}
										loading="lazy"
										decoding="async"
										className="size-10 shrink-0 rounded-md"
									/>
									<h3 className="flex-1 font-semibold">{facility.name}</h3>
									<Switch
										label={t("entry.builtSwitch", { name: facility.name })}
										checked={built}
										disabled={locked}
										onChange={(next) =>
											updateData((data) =>
												updateChiefById(data, chief.id, (current) =>
													withFacilityBuilt(current, facility.id, next)
												)
											)
										}
									/>
								</div>
								<p className="text-muted">{facility.description}</p>
								<div className="flex items-center justify-between gap-3 text-xs">
									<span className="text-muted">{t("columns.power")}</span>
									<span className="font-mono">
										{facility.power === undefined ? (
											<span className="text-muted">{t("unknown")}</span>
										) : (
											formatNumber(facility.power)
										)}
									</span>
								</div>
								<div className="flex items-center justify-between gap-3 text-xs">
									<span>
										{facility.unlockFurnaceLevel === undefined ? (
											<span className="text-muted">{t("unknown")}</span>
										) : (
											t(
												locked
													? "facilities.requires"
													: "facilities.unlocksAt",
												{ level: String(facility.unlockFurnaceLevel) }
											)
										)}
									</span>
									<span className="text-muted font-mono">
										{built ? t("built") : t("notBuilt")}
									</span>
								</div>
							</Card>
						</li>
					);
				})}
			</ul>
		</>
	);
}
