"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ImageOff, Lock, Search } from "lucide-react";
import type { Candidate, MysteryState } from "../_lib/mystery";
import FoundHistory, { type Found } from "./FoundHistory";

const STORAGE_KEY = "matchpoint-mystere";
const HISTORY_KEY = "matchpoint-mystere-historique";
const MAX_TRIES = 10;
const SILHOUETTE_CLUE = 7;
const SKIP = "passe";

type Saved = { date: string; game?: string; guesses: string[] };

function normalize(text: string) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function readSaved(): Saved | null {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
        return saved && Array.isArray(saved.guesses) ? saved : null;
    } catch {
        return null;
    }
}

function recordWin(result: MysteryState): Found[] {
    let history: Found[] = [];
    try {
        const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as Found[];
        history = Array.isArray(stored) ? stored : [];
    } catch {
        history = [];
    }
    if (result.status === "won" && result.answer && !history.some((entry) => entry.date === result.date)) {
        const { id, name, tour } = result.answer;
        history = [{ date: result.date, id, name, tour, clues: result.guesses.length }, ...history];
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }
    return history;
}

async function play(guesses: string[]): Promise<MysteryState> {
    const response = await fetch("/api/mystere", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guesses }),
    });
    if (!response.ok) {
        throw new Error("Défi indisponible");
    }
    return (await response.json()) as MysteryState;
}

function formatDate(date: string) {
    const text = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${date}T12:00:00Z`),
    );
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function untilMidnight() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const minutes = Math.ceil((midnight.getTime() - now.getTime()) / 60000);
    return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}

export default function MysteryGame({ candidates }: { candidates: Pick<Candidate, "id" | "name" | "tour" | "country">[] }) {
    const [state, setState] = useState<MysteryState | null>(null);
    const [error, setError] = useState(false);
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const [history, setHistory] = useState<Found[]>([]);

    useEffect(() => {
        const saved = readSaved();
        play(saved?.guesses ?? [])
            .then(async (result) => {
                if (saved && saved.guesses.length > 0 && (saved.date !== result.date || saved.game !== result.portrait)) {
                    return play([]);
                }
                return result;
            })
            .then((result) => {
                setState(result);
                setHistory(recordWin(result));
            })
            .catch(() => setError(true));
    }, []);

    if (error) {
        return <p className="rounded-2xl bg-white p-6 text-[13px] text-muted">Le défi du jour est indisponible pour le moment. Réessayez plus tard.</p>;
    }
    if (!state) {
        return <p className="rounded-2xl bg-white p-6 text-[13px] text-muted">Chargement du défi…</p>;
    }

    const over = state.status !== "playing";
    const guessed = new Set(state.guesses.map((guess) => guess.id));
    const suggestions =
        query.trim().length >= 2 && !selected
            ? candidates.filter((candidate) => !guessed.has(candidate.id) && normalize(candidate.name).includes(normalize(query.trim()))).slice(0, 5)
            : [];
    const points = MAX_TRIES + 1 - state.guesses.length;
    const silhouette = state.photo && (over || state.clues.length >= SILHOUETTE_CLUE);

    async function send(id: string) {
        if (!state) {
            return;
        }
        setSending(true);
        const guesses = [...state.guesses.map((guess) => guess.id), id];
        try {
            const result = await play(guesses);
            setState(result);
            setHistory(recordWin(result));
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: result.date, game: result.portrait, guesses: result.guesses.map((guess) => guess.id) }));
            setQuery("");
            setSelected(null);
        } catch {
            setError(true);
        } finally {
            setSending(false);
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        if (selected) {
            send(selected);
        }
    }

    return (
        <div className="flex flex-col gap-16">
            <header className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-[11px] font-bold text-brand-deep uppercase">Défi du jour</p>
                    <p className="rounded-full bg-ball px-3 py-1 text-[11px] font-bold text-brand-deep">
                        {state.status === "won" ? "Partie gagnée" : state.status === "lost" ? "Partie perdue" : `Essai ${state.guesses.length + 1} sur ${MAX_TRIES}`}
                    </p>
                </div>
                <h1 className="font-display text-[44px] leading-[1.05] font-bold text-ink md:text-[64px]">Le joueur mystère</h1>
                <p className="text-[13px] text-muted md:text-sm">{formatDate(state.date)}</p>
                <p className="text-[15px] text-ink">À deviner : un joueur ou une joueuse du top 50 ATP ou WTA.</p>
            </header>

            <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
                <section aria-label="Portrait" className={`flex flex-col overflow-hidden rounded-3xl bg-brand lg:col-start-1 lg:self-stretch ${over ? "lg:row-start-2" : "lg:row-start-1"}`}>
                    <div className="flex min-h-60 flex-1 items-end justify-center px-6 pt-8">
                        {silhouette ? (
                            <Image
                                unoptimized
                                src={state.portrait}
                                alt={over && state.answer ? `Portrait de ${state.answer.name}` : "Silhouette du joueur mystère"}
                                width={600}
                                height={436}
                                className={`h-auto w-[125%] max-w-150 shrink-0 transition-[filter] duration-700 ${over ? "" : "brightness-0"}`}
                                onError={(event) => {
                                    event.currentTarget.src = "/silhouette.svg";
                                }}
                            />
                        ) : (
                            <p className="flex flex-col items-center gap-2 self-center pb-8 text-center text-white">
                                {state.photo ? <Lock aria-hidden="true" className="size-8" /> : <ImageOff aria-hidden="true" className="size-8" />}
                                <span className="text-[13px]">
                                    {state.photo ? `Silhouette verrouillée jusqu'à l'indice ${SILHOUETTE_CLUE}` : "Pas de photo pour ce joueur"}
                                </span>
                            </p>
                        )}
                    </div>
                    <div className="flex flex-col gap-1 bg-brand-deep p-5 text-white md:p-6">
                        {over && state.answer ? (
                            <>
                                <p className="text-[11px] uppercase">Portrait révélé</p>
                                <p className="font-display text-3xl font-bold">{state.answer.name}</p>
                                <p className="text-[13px]">
                                    {state.answer.country} · Circuit {state.answer.tour.toUpperCase()}
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="text-[11px] uppercase">Portrait sous secret</p>
                                <p className="font-display text-3xl font-bold">Qui est-ce ?</p>
                                <p className="text-[13px]">
                                    {state.photo ? `La silhouette se débloque au ${SILHOUETTE_CLUE}e indice, le portrait en fin de partie.` : "Sans photo : un autre indice remplace la silhouette."}
                                </p>
                            </>
                        )}
                    </div>
                </section>

                {over && state.answer && (
                    <section
                        aria-live="polite"
                        className="order-first flex flex-col items-start gap-5 rounded-2xl bg-white p-6 md:flex-row md:items-center md:justify-between md:p-8 lg:order-none lg:col-span-2 lg:row-start-1"
                    >
                        <div className="flex flex-col items-start gap-2">
                            <p className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${state.status === "won" ? "bg-grass/15 text-grass" : "bg-live/10 text-live"}`}>
                                {state.status === "won" ? "Victoire" : "Défaite"}
                            </p>
                            <h2 className="font-display text-3xl font-bold text-ink md:text-4xl">{state.status === "won" ? "Jeu, set et match !" : "Balle de match manquée"}</h2>
                            <p className="text-[15px] text-ink">
                                {state.status === "won"
                                    ? `Trouvé au ${state.guesses.length}${state.guesses.length === 1 ? "er" : "e"} indice · ${points} point${points > 1 ? "s" : ""} sur ${MAX_TRIES}`
                                    : `C'était ${state.answer.name}.`}
                            </p>
                        </div>
                        <div className="flex flex-col items-start gap-3 md:items-end">
                            <Link
                                href={`/joueurs/${state.answer.id}?circuit=${state.answer.tour}`}
                                className="flex min-h-12 items-center rounded-full bg-brand-deep px-8 font-display font-bold text-white transition-colors hover:bg-brand"
                            >
                                Voir sa fiche
                            </Link>
                            <p className="text-[13px] font-bold text-brand-deep">Prochain joueur dans {untilMidnight()}</p>
                        </div>
                    </section>
                )}

                <section aria-labelledby="clues-title" className={`flex flex-col gap-3 lg:col-start-2 ${over ? "lg:row-start-2" : "lg:row-start-1"}`}>
                    <div className="flex items-baseline justify-between gap-4">
                        <h2 id="clues-title" className="font-display text-2xl font-bold text-ink md:text-[28px]">
                            Indices
                        </h2>
                        <p className="text-[13px] text-muted">
                            {state.clues.length} sur {MAX_TRIES} révélés
                        </p>
                    </div>
                    <p className="text-[13px] text-muted">Du plus difficile au plus facile : un nouvel indice après chaque essai raté.</p>
                    <ol aria-live="polite" className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 md:gap-3">
                        {Array.from({ length: MAX_TRIES }, (_, index) => {
                            const clue = state.clues[index];
                            return (
                                <li
                                    key={index}
                                    className={`flex flex-col gap-2 rounded-xl px-4 py-3.5 ${clue ? "border border-brand/20 bg-white" : "bg-ink/5"}`}
                                >
                                    <p className="flex flex-col gap-0.5 text-[12px] text-muted sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                                        <span>
                                            <span className="font-bold text-brand-deep">{String(index + 1).padStart(2, "0")}</span> {clue ? clue.label : "Indice verrouillé"}
                                        </span>
                                        {clue && <span className="shrink-0 text-[11px] uppercase">{clue.level}</span>}
                                    </p>
                                    {clue ? (
                                        <p className="font-display text-[17px] font-bold text-ink">{clue.value}</p>
                                    ) : (
                                        <p className="flex items-center gap-1.5 text-[15px] text-muted">
                                            <Lock aria-hidden="true" className="size-4" />
                                            Verrouillé
                                        </p>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </section>

                {!over && (
                    <section aria-labelledby="guess-title" className="flex flex-col gap-4 rounded-2xl bg-white p-5 md:p-6 lg:col-span-2 lg:row-start-2">
                        <h2 id="guess-title" className="font-display text-2xl font-bold text-ink">
                            Proposer un joueur
                        </h2>
                        <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:items-start">
                            <label htmlFor="mystery-search" className="sr-only">
                                Nom du joueur
                            </label>
                            <div className="flex flex-col gap-3 md:flex-1">
                                <div className="relative">
                                    <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink" />
                                    <input
                                        id="mystery-search"
                                        type="search"
                                        autoComplete="off"
                                        value={query}
                                        onChange={(event) => {
                                            setQuery(event.target.value);
                                            setSelected(null);
                                        }}
                                        placeholder="Tapez au moins deux lettres"
                                        aria-describedby="mystery-hint"
                                        className="min-h-12 w-full rounded-xl border border-brand bg-brand-soft/40 pr-4 pl-11 text-[15px] text-ink"
                                    />
                                </div>
                                <p id="mystery-hint" className="sr-only">
                                    Choisissez un joueur dans la liste, puis validez.
                                </p>
                                {suggestions.length > 0 && (
                                    <ul className="flex flex-col overflow-hidden rounded-xl border border-ink/10">
                                        {suggestions.map((candidate) => (
                                            <li key={candidate.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelected(candidate.id);
                                                        setQuery(candidate.name);
                                                    }}
                                                    className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left hover:bg-brand-soft"
                                                >
                                                    <span className="text-[13px] font-bold text-ink">{candidate.name}</span>
                                                    <span className="shrink-0 text-[11px] text-muted">
                                                        {candidate.tour.toUpperCase()} · {candidate.country}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
                                <button
                                    type="submit"
                                    disabled={!selected || sending}
                                    className="flex min-h-12 items-center justify-center rounded-full bg-brand-deep px-8 font-display font-bold text-white transition-colors hover:bg-brand disabled:opacity-50 sm:w-48"
                                >
                                    {sending ? "Vérification…" : "Valider"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => send(SKIP)}
                                    disabled={sending}
                                    className="flex min-h-12 items-center justify-center rounded-full border border-ink px-8 font-display font-bold text-ink transition-colors hover:bg-brand-soft disabled:opacity-50"
                                >
                                    Passer
                                </button>
                            </div>
                        </form>
                        <p className="text-[11px] text-muted">Pas d&apos;idée ? Passer compte comme un essai et débloque l&apos;indice suivant.</p>
                    </section>
                )}
            </div>

            <FoundHistory history={history} />
        </div>
    );
}
