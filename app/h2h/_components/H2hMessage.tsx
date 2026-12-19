import Link from "next/link";

type H2hMessageProps = {
    eyebrow: string;
    title: string;
    text: string;
    action: string;
    href: string;
};

export default function H2hMessage({ eyebrow, title, text, action, href }: H2hMessageProps) {
    return (
        <section aria-labelledby="message-title" className="flex flex-col items-center gap-5 rounded-2xl bg-white/10 p-8 text-center md:p-12">
            <p className="text-[11px] text-ball uppercase">{eyebrow}</p>
            <h2 id="message-title" className="font-display text-2xl leading-snug font-bold text-white md:text-[32px]">
                {title}
            </h2>
            <p className="max-w-lg text-[14px] text-white/80">{text}</p>
            <Link
                href={href}
                scroll={false}
                className="flex min-h-13 items-center min-[360px]:min-w-56 rounded-full bg-ball px-5 font-display text-lg font-bold text-brand-deep transition-colors hover:bg-white"
            >
                {action}
            </Link>
        </section>
    );
}
