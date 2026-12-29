"use client";

import { useTranslations } from "next-intl";
import { LuCircleAlert } from "react-icons/lu";
import { formatNumber } from "@/lib/format";
import type { FormationPlanView } from "@/service/formations";
import { TROOP_IDS } from "@/service/troops";
import { allTroops } from "@/data/game/troops";
import { Card } from "@/comps/ui/Card";
import { Note } from "@/comps/ui/Note";

const troopName = (troopId: string) =>
	allTroops.find((troop) => troop.id === troopId)?.name ?? troopId;

export function TroopCheckCard({ plan }: { plan: FormationPlanView }) {
	const t = useTranslations("formations.summary");
	const planned = TROOP_IDS.some((troopId) => plan.needs[troopId].needed > 0);

	return (
		<Card className="flex flex-col gap-3 p-4">
			<h2 className="font-semibold">{t("title")}</h2>
			<div className="overflow-x-auto">
				<table className="w-full text-start">
					<thead>
						<tr className="text-muted text-xs">
							<th />
							<th className="px-2 py-1 text-end font-medium">{t("needed")}</th>
							<th className="px-2 py-1 text-end font-medium">{t("owned")}</th>
							<th className="py-1 ps-2 text-end font-medium">{t("balance")}</th>
						</tr>
					</thead>
					<tbody>
						{TROOP_IDS.map((troopId) => {
							const need = plan.needs[troopId];
							const short = need.balance < 0;
							return (
								<tr key={troopId} className="border-line border-t-[1.5px]">
									<th scope="row" className="py-2 pe-2 font-semibold">
										{troopName(troopId)}
									</th>
									<td className="px-2 py-2 text-end font-mono">
										{formatNumber(need.needed)}
									</td>
									<td className="px-2 py-2 text-end font-mono">
										{formatNumber(need.owned)}
									</td>
									<td
										className={`py-2 ps-2 text-end font-mono ${short ? "text-danger" : ""}`}
									>
										{short
											? t("short", { amount: formatNumber(-need.balance) })
											: t("spare", { amount: formatNumber(need.balance) })}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
			{planned ? (
				<Note
					tone={plan.enough ? "info" : "warning"}
					title={plan.enough ? t("enoughTitle") : t("notEnoughTitle")}
				>
					{plan.enough ? (
						t("enough", {
							count: formatNumber(
								plan.formations.filter((item) => !item.heroesOnly).length
							),
						})
					) : (
						<span className="inline-flex items-center gap-2">
							<LuCircleAlert size={16} aria-hidden="true" />
							{t("notEnough")}
						</span>
					)}
				</Note>
			) : (
				<p className="text-muted text-sm">{t("noPlan")}</p>
			)}
		</Card>
	);
}
