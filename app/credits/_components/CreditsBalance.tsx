"use client";

import { useState } from "react";
import type { CreditsResult } from "@/lib/acesapi";

const MONTHLY_CREDITS = 500;

const MESSAGES: Record<Exclude<CreditsResult["status"], "ok">, string> = {
    mock: "Mode données simulées : aucun crédit consommé.",
    "missing-key": "Aucune clé AcesAPI configurée.",
    refused: "La clé AcesAPI a été refusée. Vérifiez-la dans .env.local.",
    "rate-limited": "Trop de demandes en peu de temps. Réessayez dans une minute.",
    unavailable: "Le solde est indisponible pour le moment.",
};

export default function CreditsBalance() {
    const [result, setResult] = useState<CreditsResult | null>(null);
    const [loading, setLoading] = useState(false);

    async function check() {
        setLoading(true);
        try {
            const response = await fetch("/api/credits", { method: "POST" });
            setResult((await response.json()) as CreditsResult);
        } catch {
            setResult({ status: "unavailable" });
        } finally {
            setLoading(false);
        }
    }

    const remaining = result?.status === "ok" ? result.remaining : null;
    const ratio = remaining === null ? 0 : Math.min(remaining / MONTHLY_CREDITS, 1);

    return (
        <div aria-live="polite" className="flex flex-col gap-5">
            {remaining !== null && (
                <div className="flex flex-col gap-4">
                    <p className="flex flex-col gap-2">
                        <span className="font-display text-5xl font-bold text-brand-deep md:text-6xl">
                            {remaining} <span className="text-ink/40">/ {MONTHLY_CREDITS}</span>
                        </span>
                        <span className="text-[15px] text-ink">crédits restants</span>
                    </p>
                    <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-brand-soft">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${ratio * 100}%` }} />
                    </div>
                </div>
            )}
            {result && result.status !== "ok" && <p className="text-[15px] text-ink">{MESSAGES[result.status]}</p>}
            <div className="flex flex-col items-start gap-2">
                <button
                    type="button"
                    onClick={check}
                    disabled={loading}
                    className="flex min-h-11 items-center rounded-full bg-brand-deep px-5 text-[13px] text-white transition-colors hover:bg-brand disabled:opacity-60"
                >
                    {loading ? "Consultation…" : remaining === null ? "Voir mon solde" : "Actualiser"}
                </button>
                <p className="text-[11px] text-muted">Chaque consultation coûte 1 crédit.</p>
            </div>
        </div>
    );
}
