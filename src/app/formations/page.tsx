"use client";

import { useTranslations } from "next-intl";
import { FormationsView } from "@/comps/formations/FormationsView";
import { ChiefGate } from "@/comps/layout/ChiefGate";

export default function FormationsPage() {
	const t = useTranslations("formations.page");

	return <ChiefGate title={t("title")}>{(chief) => <FormationsView chief={chief} />}</ChiefGate>;
}
