"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/classement", label: "Classement" },
  { href: "/tournois", label: "Tournois" },
  { href: "/h2h", label: "Face-à-face", short: "H2H" },
  { href: "/actualites", label: "Actus" },
] as const;

/** Diamètre de la balle, en pixels */
const BALL_SIZE = 22;
/** Espace entre la balle et le bord du creux, identique sur le dessus et les côtés */
const NOTCH_GAP = 6;
/** Rayon du creux : cercle centré sur la balle, donc écart constant tout autour */
const NOTCH_RADIUS = BALL_SIZE / 2 + NOTCH_GAP;
/** Animation commune au creux et à la balle */
const EASE = "550ms cubic-bezier(0.34, 1.4, 0.64, 1)";

type TrackerState = {
  x: number;        // centre de l'onglet actif, en px depuis le bord gauche de la barre
  rotation: number; // rotation cumulée de la balle (effet « roule »)
  visible: boolean;
  animate: boolean; // false au premier affichage et au redimensionnement
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Balle de tennis en SVG (aucune image à charger) */
function TennisBall() {
  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%">
      <circle cx="10" cy="10" r="9.5" fill="#D9F03C" stroke="#B8CC2A" strokeWidth="1" />
      <path d="M3 4.5 C7 7, 7 13, 3 15.5" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M17 4.5 C13 7, 13 13, 17 15.5" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function TennisNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [tracker, setTracker] = useState<TrackerState>({ x: 0, rotation: 0, visible: false, animate: false });

  const activeIndex = LINKS.findIndex((link) => isActive(pathname, link.href));

  // Calcule où placer le creux et la balle : sous le centre de l'onglet actif
  const placeTracker = useCallback(
    (animate: boolean) => {
      const link = linkRefs.current[activeIndex];
      if (!link) {
        setTracker((prev) => ({ ...prev, visible: false }));
        return;
      }
      const x = link.offsetLeft + link.offsetWidth / 2;

      setTracker((prev) => {
        const shouldAnimate = animate && prev.visible;
        // Une balle qui roule fait un tour complet tous les π × diamètre pixels
        const turn = shouldAnimate ? ((x - prev.x) / (Math.PI * BALL_SIZE)) * 360 : 0;
        return { x, rotation: prev.rotation + turn, visible: true, animate: shouldAnimate };
      });
    },
    [activeIndex],
  );

  // Dernière version de placeTracker, lue par le ResizeObserver sans le recréer
  const placeTrackerRef = useRef(placeTracker);

  // Changement de page : le creux et la balle glissent
  useLayoutEffect(() => {
    placeTrackerRef.current = placeTracker;
    placeTracker(true);
  }, [placeTracker]);

  // Changement de largeur (rotation d'écran, zoom) : repositionnement sans animation.
  // Créé une seule fois : le recréer à chaque page relancerait son premier appel,
  // qui couperait l'animation en cours.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => placeTrackerRef.current(false));
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // Le creux : un masque circulaire centré sur --notch-x, au ras du bord bas de la barre
  const mask = `radial-gradient(circle ${NOTCH_RADIUS}px at var(--notch-x) 100%, transparent ${NOTCH_RADIUS - 0.5}px, #000 ${NOTCH_RADIUS}px)`;

  return (
    <nav aria-label="Navigation principale" className="page-container w-full pb-7 pt-3">
      <div className="relative">
        {/* L'ombre s'applique à la barre déjà creusée : le contour suit le creux */}
        <div className="nav-shadow">
          <ul
            ref={listRef}
            className="relative flex justify-around rounded-[18px] bg-white px-1 md:px-2.5 motion-reduce:transition-none!"
            style={
              {
                "--notch-x": `${tracker.x}px`,
                WebkitMask: tracker.visible ? mask : undefined,
                mask: tracker.visible ? mask : undefined,
                transition: tracker.animate ? `--notch-x ${EASE}` : "none",
              } as CSSProperties
            }
          >
            {LINKS.map((link, i) => {
              const active = i === activeIndex;
              return (
                <li key={link.href}>
                  <Link
                    ref={(el) => {
                      linkRefs.current[i] = el;
                    }}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-14 items-center rounded-xl px-1.5 pb-5 pt-2 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand md:px-3.5 md:text-[15px] ${
                      active ? "font-semibold text-brand" : "font-medium text-ink/60 hover:text-ink"
                    }`}
                  >
                    {"short" in link ? (
                      <>
                        <span className="md:hidden">{link.short}</span>
                        <span className="hidden md:inline">{link.label}</span>
                      </>
                    ) : (
                      link.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* La balle, posée dans le creux : décorative, ignorée par les lecteurs d'écran */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-full h-0 w-0 motion-reduce:transition-none!"
          style={{
            transform: `translateX(${tracker.x}px)`,
            transition: tracker.animate ? `transform ${EASE}` : "none",
            opacity: tracker.visible ? 1 : 0,
          }}
        >
          <span
            className="absolute drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.18)] motion-reduce:transition-none!"
            style={{
              left: -BALL_SIZE / 2,
              top: -BALL_SIZE / 2,
              width: BALL_SIZE,
              height: BALL_SIZE,
              transform: `rotate(${tracker.rotation}deg)`,
              transition: tracker.animate ? `transform ${EASE}` : "none",
            }}
          >
            <TennisBall />
          </span>
        </div>
      </div>
    </nav>
  );
}
