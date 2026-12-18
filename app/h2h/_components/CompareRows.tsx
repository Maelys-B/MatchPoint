import type { ReactNode } from "react";

export type CompareRow = {
    label: string;
    first?: ReactNode;
    second?: ReactNode;
};

type CompareRowsProps = {
    id: string;
    eyebrow: string;
    title: string;
    note: string;
    firstName: string;
    secondName: string;
    rows: CompareRow[];
};

export default function CompareRows({ id, eyebrow, title, note, firstName, secondName, rows }: CompareRowsProps) {
    return (
        <section aria-labelledby={id} className="flex flex-col gap-4 md:gap-6">
            <div className="flex flex-col gap-3">
                <p className="text-[11px] text-white/80 uppercase">{eyebrow}</p>
                <h2 id={id} className="font-display text-[32px] leading-[1.1] font-bold text-white md:text-[40px]">
                    {title}
                </h2>
                <p className="text-[12px] text-white/80">{note}</p>
            </div>
            <table className="w-full table-fixed border-separate border-spacing-y-3 text-white">
                <thead>
                    <tr className="text-[11px] text-white/80 uppercase">
                        <th scope="col" className="text-center font-normal md:text-left">
                            {firstName}
                        </th>
                        <th scope="col" className="text-center font-normal">
                            Indicateur
                        </th>
                        <th scope="col" className="text-center font-normal md:text-right">
                            {secondName}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.label} className="bg-white/10">
                            <td className="rounded-l-xl px-3 py-4 text-center font-display text-lg font-bold md:px-5 md:text-left md:text-2xl">
                                {row.first ?? "—"}
                            </td>
                            <th scope="row" className="px-2 py-4 text-center text-[12px] font-normal text-white/80 md:text-[13px]">
                                {row.label}
                            </th>
                            <td className="rounded-r-xl px-3 py-4 text-center font-display text-lg font-bold md:px-5 md:text-right md:text-2xl">
                                {row.second ?? "—"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
