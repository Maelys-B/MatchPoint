export type AcesSurface = "hard" | "clay" | "grass";

export type AcesRecord = {
  wins: number;
  losses: number;
  win_pct: number;
};

export type AcesSurfaceSplit = AcesRecord & {
  surface: AcesSurface;
};

export type AcesSurfaceSplitsResponse = {
  tour: string;
  player_id: string;
  name: string;
  season: number | null;
  overall: AcesRecord;
  splits: AcesSurfaceSplit[];
};
