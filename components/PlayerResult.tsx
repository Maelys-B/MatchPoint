import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Tour } from "@/lib/espn";
import type { EspnFlag } from "@/lib/types/espn";
import Portrait from "@/components/Portrait";

export default function PlayerResult({
    id,
    name,
    tour,
    flag,
    children,
}: {
    id: string;
    name: string;
    tour: Tour;
    flag?: EspnFlag;
    children: ReactNode;
}) {
    return (
        <li className="relative flex items-center gap-3 border-t border-ink/10 py-3 md:gap-6">
            <span className="size-8 shrink-0 overflow-hidden rounded-full bg-brand-soft md:size-11 [&>img]:size-full [&>img]:object-cover">
                <Portrait size={44} />
            </span>
            <Link
                href={`/joueurs/${id}?circuit=${tour}`}
                className="min-w-0 flex-1 truncate font-display text-[13px] font-bold text-ink after:absolute after:inset-0 after:content-[''] hover:underline md:text-base"
            >
                {name}
            </Link>
            {flag && (
                <Image src={flag.href} alt={flag.alt} width={15} height={9} className="h-2.25 w-3.75 object-cover" />
            )}
            <span className="shrink-0 text-[11px] text-muted">{children}</span>
        </li>
    );
}
