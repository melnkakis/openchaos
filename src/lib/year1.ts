import year1 from "@/data/year-1.json";

// OpenChaos's first year, summed up by scripts/collect-year-1.mjs. The file
// holds only the results; how they're counted lives in that script.

/** A pull request among the year's highlights, with its votes. */
export interface Highlight {
  number: number;
  title: string;
  merged: boolean;
  up: number;
  down: number;
}

export interface Credit {
  login: string;
  /** Pull requests opened. */
  count: number;
  /** How large the name is drawn, relative to the others. */
  weight: number;
}

export interface YearSummary {
  collectedAt: string;
  stars: number;
  opened: number;
  merged: number;
  votes: number;
  voters: number;
  contributors: number;
  comments: number;
  mostLoved: Highlight | null;
  mostRejected: Highlight | null;
  mostControversial: Highlight | null;
  shutItDown: Highlight | null;
  /** The day with the most votes, as an ISO date. */
  busiestDay: { date: string; votes: number } | null;
  mostDiscussed: { number: number; title: string; comments: number } | null;
  /** Every merged pull request, oldest first: what the votes built. */
  merges: { number: number; title: string; mergedAt: string }[];
  /** Everyone who opened a pull request, largest first. */
  credits: Credit[];
}

export function yearOne(): YearSummary {
  return year1 as YearSummary;
}
