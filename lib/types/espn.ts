export type EspnRef = {
  $ref: string;
};

export type EspnErrorResponse = {
  error: {
    message: string;
    code: number;
  };
};

export type EspnLink = {
  rel: string[];
  href: string;
  text: string;
};

export type EspnRankAthlete = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  shortname: string;
  flag: string;
  flagAltText: string;
  headshot?: string;
  age: number;
  citizenshipCountry: string;
};

export type EspnRank = {
  current: number;
  previous: number;
  points: number;
  trend: string;
  athlete: EspnRankAthlete;
};

export type EspnRanking = {
  name: string;
  update: string;
  ranks: EspnRank[];
};

export type EspnRankingsResponse = {
  rankings: EspnRanking[];
};

export type EspnRefsResponse = {
  items: EspnRef[];
};

export type EspnCoreRankingResponse = {
  lastUpdated: string;
  ranks: {
    current: number;
    previous: number;
    points: number;
    trend: string;
    athlete: EspnRef;
  }[];
};

export type EspnCoreAthleteResponse = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  shortName: string;
  age?: number;
  flag?: EspnFlag;
  headshot?: {
    href: string;
  };
  citizenshipCountry?: {
    abbreviation: string;
  };
};

export type EspnStatus = {
  period: number;
  type: {
    name: string;
    state: "pre" | "in" | "post";
    completed: boolean;
    description: string;
    detail: string;
    shortDetail: string;
  };
};

export type EspnFlag = {
  href: string;
  alt: string;
};

export type EspnLinescore = {
  value: number;
  tiebreak?: number;
  winner?: boolean;
};

export type EspnCompetitor = {
  id: string;
  order: number;
  homeAway: "home" | "away";
  winner?: boolean;
  curatedRank?: {
    current: number;
  };
  athlete: {
    displayName: string;
    shortName: string;
    fullName: string;
    flag?: EspnFlag;
    links: EspnLink[];
  };
  linescores?: EspnLinescore[];
  possession?: boolean;
  score?: string;
};

export type EspnCompetition = {
  id: string;
  date: string;
  startDate: string;
  status: EspnStatus;
  venue: {
    fullName: string;
    court: string;
  };
  type: {
    text: string;
    slug: string;
  };
  round: {
    id?: string;
    displayName: string;
  };
  timeValid?: boolean;
  notes?: {
    text: string;
  }[];
  competitors: EspnCompetitor[];
};

export type EspnGrouping = {
  grouping: {
    id: string;
    slug: string;
    displayName: string;
  };
  competitions: EspnCompetition[];
};

export type EspnPreviousWinner = {
  displayName: string;
  shortDisplayName: string;
  type: {
    text: string;
    slug: string;
  };
};

export type EspnScoreboardEvent = {
  id: string;
  date: string;
  endDate: string;
  major: boolean;
  name: string;
  shortName: string;
  season: {
    year: number;
  };
  status?: EspnStatus | null;
  venue?: {
    displayName: string;
  } | null;
  previousWinners?: EspnPreviousWinner[];
  groupings: EspnGrouping[];
};

export type EspnScoreboardResponse = {
  events: EspnScoreboardEvent[];
};

export type EspnNewsImage = {
  id: number;
  url: string;
  width: number;
  height: number;
  name: string;
  credit?: string;
};

export type EspnArticle = {
  id: number;
  type: string;
  headline: string;
  description: string;
  published: string;
  lastModified: string;
  images: EspnNewsImage[];
  links: {
    web: {
      href: string;
    };
  };
};

export type EspnNewsResponse = {
  header: string;
  articles: EspnArticle[];
};

export type EspnEventsResponse = {
  count: number;
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  items: EspnRef[];
};

export type EspnAthleteResponse = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  displayName: string;
  shortName: string;
  age: number;
  dateOfBirth: string;
  height?: number;
  displayHeight: string;
  displayWeight: string;
  debutYear: number;
  active: boolean;
  birthPlace: {
    summary: string;
  };
  hand: {
    type: string;
    abbreviation: string;
    displayValue: string;
  };
  experience: {
    years: number;
  };
  links: EspnLink[];
  statistics: EspnRef;
};

export type EspnStat = {
  name: string;
  displayName: string;
  abbreviation: string;
  value: number;
  displayValue: string;
};

export type EspnStatCategory = {
  name: string;
  displayName: string;
  stats: EspnStat[];
};

export type EspnAthleteStatsResponse = {
  athlete: EspnRef;
  splits: {
    name: string;
    categories: EspnStatCategory[];
  };
};

export type EspnSearchPlayer = {
  id: string;
  displayName: string;
  league: string;
  isActive: boolean;
  isRetired: boolean;
  flag?: EspnFlag;
  citizenshipCountry?: {
    abbreviation: string;
    name: string;
  };
};

export type EspnSearchResponse = {
  items: EspnSearchPlayer[];
};

export type EspnEventLogItem = {
  event: EspnRef;
  competition: EspnRef;
  competitor: EspnRef;
  played: boolean;
};

export type EspnEventLogResponse = {
  events: {
    count: number;
    items: EspnEventLogItem[];
  };
};

export type EspnEventCompetitor = {
  id: string;
  name: string;
  order: number;
  winner?: boolean;
};

export type EspnEventCompetition = {
  id: string;
  date: string;
  type: {
    slug: string;
  };
  round: {
    description: string;
  };
  notes?: {
    type: string;
    text: string;
  }[];
  competitors: EspnEventCompetitor[];
};

export type EspnEventResponse = {
  id: string;
  name: string;
  date: string;
  endDate: string;
  location?: {
    city: string;
    country: string;
  };
  status?: EspnStatus;
  competitions: EspnEventCompetition[];
};
