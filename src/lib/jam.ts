import type { PullRequest } from "@/lib/github";

import { JAM_LABEL, VOTING_CLOSES, VOTING_OPENS } from "../../.github/scripts/jam.mjs";

// The jam's label and dates come from the weekly merge's own rules, so the
// page can never disagree with what the merge actually does.
export { JAM_LABEL, VOTING_CLOSES, VOTING_OPENS };

/**
 * Demos run on the maintainers' servers under this domain. An author can edit
 * their own PR description, so a demo link anywhere else is never shown.
 */
export const DEMO_DOMAIN = "demo.openchaos.dev";

export function isDemoLink(link: string | null): link is string {
  if (!link) return false;
  try {
    const url = new URL(link);
    return url.protocol === "https:" && (url.hostname === DEMO_DOMAIN || url.hostname.endsWith(`.${DEMO_DOMAIN}`));
  } catch {
    return false;
  }
}

export interface JamEntry {
  pull: PullRequest;
  /** The entry's demo, if a maintainer has deployed it. */
  demo: string | null;
  /** 👍 cast during the voting week, or null before it opens. */
  votes: number | null;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * The open jam entries, in random order so no entry always sits on top and
 * gets seen first. Before the voting week, votes don't count, so none are shown.
 */
export function jamEntries(pulls: PullRequest[], now: number, random: () => number = Math.random): JamEntry[] {
  const entries = pulls.filter((p) => p.state === "open" && p.labels.includes(JAM_LABEL));
  const voting = now >= VOTING_OPENS;
  return shuffle(entries, random).map((pull) => ({
    pull,
    demo: isDemoLink(pull.demo) ? pull.demo : null,
    votes: voting
      ? pull.upvotedAt.filter((at) => {
          const t = Date.parse(at);
          return t >= VOTING_OPENS && t < VOTING_CLOSES;
        }).length
      : null,
  }));
}
