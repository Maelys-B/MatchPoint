import Link from "next/link";
import { PLAYERS_PER_PAGE } from "../_lib/params";

function visiblePages(page: number, pageCount: number): (number | "…")[] {
    const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
        .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
        .sort((a, b) => a - b);

    return pages.flatMap((pageNumber, index) =>
        index > 0 && pageNumber - pages[index - 1] > 1 ? ["…" as const, pageNumber] : [pageNumber],
    );
}

export default function Pagination({
    page,
    pageCount,
    total,
    pageHref,
}: {
    page: number;
    pageCount: number;
    total: number;
    pageHref: (pageNumber: number) => string;
}) {
    const start = (page - 1) * PLAYERS_PER_PAGE + 1;
    const end = Math.min(page * PLAYERS_PER_PAGE, total);
    const arrowClass =
        "flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-soft";

    return (
        <div className="flex items-center justify-between gap-4">
            <p className="text-[13px] text-muted">
                {start}–{end} sur {total} {total > 1 ? "joueurs" : "joueur"}
            </p>

            {pageCount > 1 && (
                <nav aria-label="Pages du classement" className="flex items-center gap-1 rounded-full bg-white p-1.5 text-[13px]">
                    {page > 1 && (
                        <Link href={pageHref(page - 1)} scroll={false} className={arrowClass}>
                            <span aria-hidden="true">←</span>
                            <span className="sr-only">Page précédente</span>
                        </Link>
                    )}

                    <span className="px-2 text-ink md:hidden">
                        {page} / {pageCount}
                    </span>

                    <ul className="hidden items-center gap-1 md:flex">
                        {visiblePages(page, pageCount).map((pageNumber, index) =>
                            pageNumber === "…" ? (
                                <li key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-muted">
                                    …
                                </li>
                            ) : (
                                <li key={pageNumber}>
                                    <Link
                                        href={pageHref(pageNumber)}
                                        scroll={false}
                                        aria-current={pageNumber === page ? "page" : undefined}
                                        className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-soft aria-[current=page]:bg-brand-deep aria-[current=page]:font-bold aria-[current=page]:text-white"
                                    >
                                        <span className="sr-only">Page </span>
                                        {pageNumber}
                                    </Link>
                                </li>
                            ),
                        )}
                    </ul>

                    {page < pageCount && (
                        <Link href={pageHref(page + 1)} scroll={false} className={arrowClass}>
                            <span aria-hidden="true">→</span>
                            <span className="sr-only">Page suivante</span>
                        </Link>
                    )}
                </nav>
            )}
        </div>
    );
}
