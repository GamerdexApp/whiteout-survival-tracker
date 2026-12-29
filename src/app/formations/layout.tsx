import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Formations",
	robots: { index: false, follow: true },
};

export default function FormationsLayout({ children }: { children: React.ReactNode }) {
	return children;
}
