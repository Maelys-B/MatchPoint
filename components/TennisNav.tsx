"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import TennisBall from "@/components/TennisBall";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/classement", label: "Classement" },
  { href: "/tournois", label: "Tournois" },
  { href: "/h2h", label: "Face-à-face", short: "H2H" },
  { href: "/actualites", label: "Actus" },
] as const;

const BALL_SIZE = 22;
const NOTCH_GAP = 6;
const NOTCH_RADIUS = BALL_SIZE / 2 + NOTCH_GAP;
const EASE = "550ms cubic-bezier(0.34, 1.4, 0.64, 1)";

type TrackerState = {
  x: number;
  rotation: number;
  visible: boolean;
  animate: boolean;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function TennisNav() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [tracker, setTracker] = useState<TrackerState>({ x: 0, rotation: 0, visible: false, animate: false });

  const activeIndex = LINKS.findIndex((link) => isActive(pathname, link.href));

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
        const turn = shouldAnimate ? ((x - prev.x) / (Math.PI * BALL_SIZE)) * 360 : 0;
        return { x, rotation: prev.rotation + turn, visible: true, animate: shouldAnimate };
      });
    },
    [activeIndex],
  );

  const placeTrackerRef = useRef(placeTracker);

  useLayoutEffect(() => {
    placeTrackerRef.current = placeTracker;
    placeTracker(true);
  }, [placeTracker]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => placeTrackerRef.current(false));
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  const mask = `radial-gradient(circle ${NOTCH_RADIUS}px at var(--notch-x) 100%, transparent ${NOTCH_RADIUS - 0.5}px, #000 ${NOTCH_RADIUS}px)`;

  return (
    <nav aria-label="Navigation principale" className="sticky top-0 z-40 mx-auto w-full max-w-330 pb-7 md:static md:px-10 md:pt-3">
      <div className="relative">
        <div className="nav-shadow">
          <ul
            ref={listRef}
            className="relative flex justify-around bg-white px-1 md:rounded-[18px] md:px-2.5 motion-reduce:transition-none!"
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
                    className={`flex min-h-14 items-center rounded-xl px-1 pt-2 pb-5 text-[13px] whitespace-nowrap min-[360px]:px-1.5 min-[360px]:text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand md:px-3.5 md:text-[15px] ${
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
