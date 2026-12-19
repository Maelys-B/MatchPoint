"use client";

import { Check, Palette } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { THEMES, THEME_STORAGE_KEY, isSlamTheme, themeName, type SlamTheme, type ThemeChoice } from "@/lib/theme";

const CHANGE_EVENT = "matchpoint-theme-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readChoice(): ThemeChoice {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isSlamTheme(stored) ? stored : "auto";
  } catch {
    return "auto";
  }
}

export default function ThemeMenu({ autoTheme }: { autoTheme: SlamTheme }) {
  const choice = useSyncExternalStore(subscribe, readChoice, () => "auto" as ThemeChoice);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const titleId = useId();

  const options: { id: ThemeChoice; label: string; color: string; description?: string }[] = [
    {
      id: "auto",
      label: `Automatique (${themeName(autoTheme)})`,
      description: "Suit la saison : les couleurs du Grand Chelem en cours ou à venir.",
      color: THEMES.find((theme) => theme.id === autoTheme)?.color ?? "",
    },
    ...THEMES.map((theme) => ({ id: theme.id, label: theme.name, color: theme.color })),
  ];

  useEffect(() => {
    if (!open) {
      return;
    }
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function select(next: ThemeChoice) {
    try {
      if (next === "auto") {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {}
    document.documentElement.setAttribute("data-slam", next === "auto" ? autoTheme : next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={rootRef} className="md:relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Choisir le thème"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Palette aria-hidden="true" className="size-6" />
      </button>

      <div
        id={panelId}
        role="group"
        aria-labelledby={titleId}
        hidden={!open}
        className="absolute inset-x-4 top-full z-50 -mt-3 rounded-2xl bg-white p-2 text-ink shadow-[0_12px_40px_rgb(20_33_61/0.18)] md:inset-x-auto md:right-0 md:mt-2 md:w-80"
      >
        <p id={titleId} className="px-3 pt-2 pb-1 text-[11px] font-bold text-muted uppercase">
          Choisir le thème
        </p>
        <ul className="flex flex-col gap-1">
          {options.map((option) => {
            const active = option.id === choice;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => select(option.id)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${
                    active ? "bg-brand-soft text-brand-deep" : "text-brand-deep hover:bg-brand-soft/60"
                  }`}
                >
                  <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ backgroundColor: option.color }} />
                  <span className="flex flex-col gap-0.5">
                    <span className={active ? "font-bold" : undefined}>{option.label}</span>
                    {option.description && <span className="text-xs text-muted">{option.description}</span>}
                  </span>
                  {active && <Check aria-hidden="true" className="ml-auto size-5" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
