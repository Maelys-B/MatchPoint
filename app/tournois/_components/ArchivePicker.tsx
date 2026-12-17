import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { calendarHref, type Circuit, type Order } from "../_lib/params";

export default function ArchivePicker({ circuit, year, order, years }: { circuit: Circuit; year: number; order: Order; years: number[] }) {
    return (
        <details className="group flex flex-col gap-4">
            <summary className="flex cursor-pointer list-none items-center gap-3 text-[13px] text-muted [&::-webkit-details-marker]:hidden">
                Archives
                <span className="flex min-h-11 items-center gap-2 rounded-full bg-brand-deep px-5 font-display font-bold text-white">
                    {year}
                    <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                </span>
            </summary>

            <nav aria-labelledby="archive-title" className="flex flex-col gap-4 rounded-2xl bg-white p-4 md:max-w-xl md:p-5">
                <p id="archive-title" className="font-display text-[11px] font-bold text-brand-deep uppercase">
                    Choisir une année
                </p>
                <ul className="grid grid-cols-4 gap-2 md:grid-cols-5">
                    {years.map((option) => (
                        <li key={option}>
                            <Link
                                href={calendarHref({ circuit, view: "passes", year: option, order })}
                                aria-current={option === year ? "page" : undefined}
                                className="flex min-h-11 items-center rounded-lg bg-brand-soft px-3 font-display text-[13px] font-bold text-ink transition-colors hover:bg-brand/15 aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
                            >
                                {option}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </details>
    );
}
