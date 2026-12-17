"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div role="alert" className="flex flex-col items-center gap-3 pt-10 pb-6">
            <p>Faute ! Les données n&apos;ont pas pu être chargées</p>
            <button
                type="button"
                onClick={() => retry()}
                className="rounded-full bg-brand px-5 py-2.5 font-display font-semibold text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >Rejouer le point</button>
        </div>
    );
}
