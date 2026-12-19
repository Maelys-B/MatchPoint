export type SlamTheme = "ao" | "rg" | "wimbledon" | "usopen";

export type ThemeChoice = SlamTheme | "auto";

export const THEMES: { id: SlamTheme; name: string; color: string }[] = [
  { id: "ao", name: "Open d’Australie", color: "#1e7fcb" },
  { id: "rg", name: "Roland-Garros", color: "#b5502d" },
  { id: "wimbledon", name: "Wimbledon", color: "#3f7d33" },
  { id: "usopen", name: "US Open", color: "#2b5797" },
];

export const THEME_STORAGE_KEY = "matchpoint-theme";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(${JSON.stringify(THEMES.map((theme) => theme.id))}.indexOf(t)>-1)document.documentElement.setAttribute("data-slam",t)}catch(e){}})()`;

export function isSlamTheme(value: unknown): value is SlamTheme {
  return THEMES.some((theme) => theme.id === value);
}

export function themeName(id: SlamTheme) {
  return THEMES.find((theme) => theme.id === id)?.name ?? id;
}

export function getSlamTheme(date: Date): SlamTheme {
  const month = date.getMonth();
  const day = date.getDate();
  const md = month * 100 + day;

  if (md >= 815 || md <= 31) {
    return "ao";
  }
  if ( md <= 507) {
    return "rg";
  }
  if ( md <= 614 ) {
    return "wimbledon";
  }
  return "usopen";
}
