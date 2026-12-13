import Link from "next/link";
import type { Tour } from "@/lib/espn";

const TABS: { tour: Tour; label: string }[] = [
    { tour: "atp", label: "ATP" },
    { tour: "wta", label: "WTA" },
];

export default function TourTabs({ tour }: { tour: Tour }) {
    return (
        <nav aria-label="Circuit">
            <ul className="flex gap-2">
                {TABS.map((tab) => (
                    <li key={tab.tour}>
                        <Link
                            href={`/classement?circuit=${tab.tour}`}
                            aria-current={tab.tour === tour ? "page" : undefined}
                            className="flex min-h-11 w-19 items-center justify-center rounded-[22px] bg-white text-xs text-muted transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                        >
                            {tab.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
