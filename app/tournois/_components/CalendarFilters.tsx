import Link from "next/link";
import { calendarHref, type Circuit, type Order, type View } from "../_lib/params";
import ArchivePicker from "./ArchivePicker";

const CIRCUITS: { circuit: Circuit; label: string }[] = [
    { circuit: "tous", label: "ATP + WTA" },
    { circuit: "atp", label: "ATP" },
    { circuit: "wta", label: "WTA" },
];

const ORDERS: { order: Order; label: string }[] = [
    { order: "recent", label: "Décembre → Janvier" },
    { order: "chrono", label: "Janvier → Décembre" },
];

const VIEWS: { view: View; label: string }[] = [
    { view: "a-venir", label: "À venir" },
    { view: "passes", label: "Passés" },
];

export default function CalendarFilters({
    circuit,
    view,
    year,
    order,
    years,
}: {
    circuit: Circuit;
    view: View;
    year: number;
    order: Order;
    years: number[];
}) {
    return (
        <div className="flex flex-col gap-4">
            <nav aria-label="Circuit">
                <ul className="flex flex-wrap gap-2">
                    {CIRCUITS.map((tab) => (
                        <li key={tab.circuit}>
                            <Link
                                href={calendarHref({ circuit: tab.circuit, view, year, order })}
                                aria-current={tab.circuit === circuit ? "page" : undefined}
                                className="flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-xs text-ink transition-colors hover:border-brand-deep aria-[current=page]:border-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                            >
                                {tab.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            <nav aria-label="Période">
                <ul className="flex gap-2">
                    {VIEWS.map((tab) => (
                        <li key={tab.view} className="flex-1 md:w-40 md:flex-none">
                            <Link
                                href={calendarHref({ circuit, view: tab.view, year, order })}
                                aria-current={tab.view === view ? "page" : undefined}
                                className="flex min-h-11 items-center rounded-full bg-white px-4 font-display text-[13px] font-bold text-ink transition-colors hover:text-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                            >
                                {tab.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>

            {view === "passes" && (
                <>
                    <nav aria-label="Ordre des tournois" className="flex flex-wrap items-center gap-3">
                        <p className="text-[13px] text-muted">Ordre</p>
                        <ul className="flex flex-wrap gap-2">
                            {ORDERS.map((tab) => (
                                <li key={tab.order}>
                                    <Link
                                        href={calendarHref({ circuit, view, year, order: tab.order })}
                                        scroll={false}
                                        aria-current={tab.order === order ? "page" : undefined}
                                        className="flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-xs text-ink transition-colors hover:border-brand-deep aria-[current=page]:border-brand-deep aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                                    >
                                        {tab.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <ArchivePicker circuit={circuit} year={year} order={order} years={years} />
                </>
            )}
        </div>
    );
}
