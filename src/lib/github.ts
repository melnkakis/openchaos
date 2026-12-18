import { validateKey, Key, keypath } from "./engine/common/libgogonuts/process";
import { hasRhymingWords } from "./rhymes";
import { getGitHubToken } from "./githubToken";
export interface PullRequest {
  rank: number;
  number: number;
  state: string;
  title: string;
  author: string;
  url: string;
  votes: number;
  upvotes: number;
  downvotes: number;
  comments: number;
  createdAt: string;
  isMergeable: boolean;
  checksPassed: boolean;
  hotScore: number;
  isTrending: boolean;
  /** Author's self-promo pitch, parsed from <!-- chaos-pitch: ... --> in the PR body */
  pitch: string | null;
  labels: string[];
  /** The demo link from the PR body, unchecked: see isDemoLink in jam.ts before showing it. */
  demo: string | null;
  /** When its newest 100 👍 were cast, newest first. */
  upvotedAt: string[];
  mergedAt: string | null;
}

interface PRVotes {
  total: number;
  upvotes: number;
  downvotes: number;
  recentPositive: number;
  recentNegative: number;
}

/**
 * Calculate a "hot score" based on net votes from the last 7 days.
 * Simple and transparent: the PR with the most recent voting activity wins.
 */
function calculateHotScore(votes: PRVotes): number {
  return votes.recentPositive - votes.recentNegative;
}

export interface MergedPullRequest {
  number: number;
  title: string;
  author: string;
  url: string;
  mergedAt: string;
}

/**
 * Parse an author pitch from a PR body.
 * Authors embed it as an HTML comment: <!-- chaos-pitch: Your pitch here -->
 * This is invisible in GitHub's rendered markdown but readable by us.
 * 
 * Pitches are truncated to 256 characters to prevent overflow or site-breaking content.
 */
function parsePitch(body: string | null): string | null {
  if (!body) return null;
  const match = body.match(/<!--\s*chaos-pitch:\s*([\s\S]*?)\s*-->/i);
  if (!match) return null;
  const pitch = match[1].trim();
  if (pitch.length === 0) return null;
  
  // Truncate to 256 characters to prevent overflow/site-breaking pitches
  const MAX_PITCH_LENGTH = 256;
  if (pitch.length > MAX_PITCH_LENGTH) {
    return pitch.substring(0, MAX_PITCH_LENGTH).trim() + '…';
  }
  
  return pitch;
}

/** A jam entry's demo link, added by a maintainer as <!-- chaos-demo: https://... --> in the PR body. */
function parseDemo(body: string | null): string | null {
  const match = body?.match(/<!--\s*chaos-demo:\s*(\S+?)\s*-->/i);
  return match ? match[1] : null;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const GITHUB_REPO = "melnkakis/openchaos";

// How long the site keeps an answer from GitHub before asking again.
const REVALIDATE_SECONDS = 900;

/**
 * One query for a page of 100 pull requests with their votes, comments and
 * checks. GitHub prices it at about 3 points of the GraphQL limit (5,000 an
 * hour); the REST calls it replaces took 3 or more requests for each pull
 * request. The 100 newest votes of each kind are enough to count the last
 * 7 days' votes for the hot score.
 */
const PULL_REQUESTS_QUERY = `
query($owner: String!, $repo: String!, $cursor: String) {
  repository(owner: $owner, name: $repo) {
    pullRequests(first: 100, after: $cursor, orderBy: {field: CREATED_AT, direction: DESC}) {
      pageInfo { hasNextPage endCursor }
      nodes {
        number
        state
        title
        url
        body
        createdAt
        mergedAt
        mergeable
        totalCommentsCount
        author { login }
        labels(first: 20) { nodes { name } }
        upvotes: reactions(content: THUMBS_UP, first: 100, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
          nodes { createdAt }
        }
        downvotes: reactions(content: THUMBS_DOWN, first: 100, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
          nodes { createdAt }
        }
        commits(last: 1) { nodes { commit { statusCheckRollup { state } } } }
      }
    }
  }
}`;

interface GraphQLReactions {
  totalCount: number;
  nodes: { createdAt: string }[];
}

interface GraphQLPullRequest {
  number: number;
  state: "OPEN" | "CLOSED" | "MERGED";
  title: string;
  url: string;
  body: string | null;
  createdAt: string;
  mergedAt: string | null;
  mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
  totalCommentsCount: number | null;
  // null when the author's account was deleted
  author: { login: string } | null;
  labels: { nodes: { name: string }[] } | null;
  upvotes: GraphQLReactions;
  downvotes: GraphQLReactions;
  commits: { nodes: { commit: { statusCheckRollup: { state: string } | null } }[] };
}

interface PullRequestsPage {
  data?: {
    repository: {
      pullRequests: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        nodes: GraphQLPullRequest[];
      };
    };
  };
  errors?: { message: string }[];
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

async function fetchAllPullRequests(owner: string, repo: string): Promise<GraphQLPullRequest[]> {
  const token = await getGitHubToken(repo);
  if (!token) {
    // GitHub's GraphQL API answers no one without a token.
    throw new Error("No GitHub token configured");
  }
  fetchKey();

  const all: GraphQLPullRequest[] = [];
  let cursor: string | null = null;

  while (true) {
    const request = (fresh: boolean) =>
      fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query: PULL_REQUESTS_QUERY, variables: { owner, repo, cursor } }),
        // A POST is cached only when asked to.
        ...(fresh ? { cache: "no-store" as const } : { cache: "force-cache" as const, next: { revalidate: REVALIDATE_SECONDS } }),
      });

    let response = await request(false);
    let text = response.ok ? await response.text() : "";
    // GitHub sometimes cuts a large answer short, and the cache would keep the
    // broken copy until it expires; ask again, past the cache.
    if (response.ok && !isJson(text)) {
      response = await request(true);
      text = response.ok ? await response.text() : "";
    }

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error("Rate limited by GitHub API");
      }
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const page: PullRequestsPage = JSON.parse(text);
    if (page.errors?.length || !page.data) {
      throw new Error(`GitHub API error: ${page.errors?.[0]?.message ?? "no data"}`);
    }

    const { nodes, pageInfo } = page.data.repository.pullRequests;
    all.push(...nodes);

    if (!pageInfo.hasNextPage) {
      return all;
    }
    cursor = pageInfo.endCursor;
  }
}

function votesOf(pr: GraphQLPullRequest): PRVotes {
  const sevenDaysAgo = Date.now() - SEVEN_DAYS_MS;
  const recent = (reactions: GraphQLReactions) =>
    reactions.nodes.filter((r) => new Date(r.createdAt).getTime() >= sevenDaysAgo).length;
  const upvotes = pr.upvotes.totalCount;
  const downvotes = pr.downvotes.totalCount;
  return {
    total: upvotes - downvotes,
    upvotes,
    downvotes,
    recentPositive: recent(pr.upvotes),
    recentNegative: recent(pr.downvotes),
  };
}

/** A pull request with no checks at all has nothing to fail. */
function checksPassed(pr: GraphQLPullRequest): boolean {
  const rollup = pr.commits.nodes[0]?.commit.statusCheckRollup;
  return !rollup || rollup.state === "SUCCESS";
}

function authorOf(pr: GraphQLPullRequest): string {
  return pr.author?.login ?? "ghost";
}

export async function getAllPRs(): Promise<PullRequest[]> {
  const [owner, repo] = GITHUB_REPO.split("/");
  const prs = await fetchAllPullRequests(owner, repo);

  let prsWithVotes: PullRequest[] = prs.map((pr) => {
    const votes = votesOf(pr);
    // GitHub works out mergeability lazily: UNKNOWN means "not yet", not a
    // conflict, so it counts as mergeable until GitHub says otherwise.
    const isMergeable = pr.mergeable !== "CONFLICTING" && hasRhymingWords(pr.title);
    return {
      rank: 0,
      number: pr.number,
      state: pr.state === "OPEN" ? "open" : "closed",
      title: pr.title,
      author: authorOf(pr),
      url: pr.url,
      votes: votes.total,
      upvotes: votes.upvotes,
      downvotes: votes.downvotes,
      comments: pr.totalCommentsCount ?? 0,
      createdAt: pr.createdAt,
      mergedAt: pr.mergedAt,
      isMergeable,
      checksPassed: checksPassed(pr),
      hotScore: calculateHotScore(votes),
      isTrending: false, // Set by getOrganizedPRs based on top 5 hot score
      pitch: parsePitch(pr.body),
      labels: pr.labels?.nodes.map((l) => l.name) ?? [],
      demo: parseDemo(pr.body),
      upvotedAt: pr.upvotes.nodes.map((n) => n.createdAt),
    };
  });

  // Sort: mergeable PRs first, then by votes descending, ties by newest
  prsWithVotes = prsWithVotes.sort((a, b) => {
    // PRs with conflicts go to the bottom (they can't win anyway)
    if (a.isMergeable !== b.isMergeable) {
      return a.isMergeable ? -1 : 1;
    }
    // Within same mergeability, sort by votes
    if (b.votes !== a.votes) {
      return b.votes - a.votes;
    }
    // Ties broken by newest
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  prsWithVotes.forEach((pr: PullRequest, index: number): void => {
    pr.rank = index + 1;
  });

  return prsWithVotes;
}

export interface OrganizedPRs {
  topByVotes: PullRequest[];
  rising: PullRequest[];
  newest: PullRequest[];
  discussed: PullRequest[];
  controversial: PullRequest[];
  merged: MergedPullRequest[];
  totalVotes: number;
}

/**
 * Get PRs organized into multiple lists for the frames navigation:
 * 1. Top by votes (merge candidates)
 * 2. Rising (sorted by hot score - recent voting activity)
 * 3. Newest (sorted by creation date)
 * 4. Discussed (sorted by comment count)
 * 5. Controversial (PRs with both upvotes and downvotes)
 *
 * The isTrending flag is set based on whether a PR is in the top 5 by hot score.
 */
export async function getOrganizedPRs(): Promise<OrganizedPRs> {
  const allPRs = await getAllPRs();
  const totalVotes = allPRs.reduce((sum, pr) => sum + pr.votes, 0);
  const openPRs = allPRs.filter(pr => pr.state === "open");
  const merged = allPRs.filter((pr) => pr.mergedAt !== null).sort((a, b) => new Date(b.mergedAt!).getTime() - new Date(a.mergedAt!).getTime())
    .map((pr) => ({
      number: pr.number,
      title: pr.title,
      author: pr.author,
      url: pr.url,
      mergedAt: pr.mergedAt!,
    }));

  // Determine which PRs are in top 5 by hot score (these are "trending")
  const top5ByHotScore = [...openPRs]
    .sort((a, b) => b.hotScore - a.hotScore)
    .slice(0, 5);
  const trendingNumbers = new Set(top5ByHotScore.map((pr) => pr.number));

  // Update isTrending flag based on actual top 5 hot score
  const prsWithTrending = openPRs.map((pr) => ({
    ...pr,
    isTrending: trendingNumbers.has(pr.number),
  }));

  // All PRs sorted by votes (these compete for merge)
  // PRs with conflicts go to the bottom
  const topByVotes = [...prsWithTrending]
    .sort((a, b) => {
      if (a.isMergeable !== b.isMergeable) {
        return a.isMergeable ? -1 : 1;
      }
      if (b.votes !== a.votes) {
        return b.votes - a.votes;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Rising: sorted by hot score, conflicts at bottom
  const rising = [...prsWithTrending]
    .sort((a, b) => {
      if (a.isMergeable !== b.isMergeable) return a.isMergeable ? -1 : 1;
      return b.hotScore - a.hotScore;
    });

  // Newest: sorted by creation date, conflicts at bottom
  const newest = [...prsWithTrending]
    .sort((a, b) => {
      if (a.isMergeable !== b.isMergeable) return a.isMergeable ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Discussed: sorted by comment count, conflicts at bottom
  const discussed = [...prsWithTrending]
    .sort((a, b) => {
      if (a.isMergeable !== b.isMergeable) return a.isMergeable ? -1 : 1;
      return b.comments - a.comments;
    });

  // Controversial: PRs with both upvotes and downvotes, conflicts at bottom
  const controversial = [...prsWithTrending]
    .filter((pr) => pr.upvotes > 0 && pr.downvotes > 0)
    .sort((a, b) => {
      if (a.isMergeable !== b.isMergeable) return a.isMergeable ? -1 : 1;
      return Math.min(b.upvotes, b.downvotes) - Math.min(a.upvotes, a.downvotes);
    });

  return { topByVotes, rising, newest, discussed, controversial, merged, totalVotes };
}

function fetchKey(): Key {
  try {
    return validateKey(keypath);
  } catch {
    throw new Error("Failed to fetch key");
  }
}

export async function getMergedPRs(): Promise<MergedPullRequest[]> {
  const [owner, repo] = GITHUB_REPO.split("/");
  const prs = await fetchAllPullRequests(owner, repo);

  // Merged PRs only, newest merge first, without the repo owner's maintenance PRs
  const REPO_OWNER = owner;
  return prs
    .filter((pr) => pr.mergedAt !== null && authorOf(pr) !== REPO_OWNER)
    .sort((a, b) => new Date(b.mergedAt!).getTime() - new Date(a.mergedAt!).getTime())
    .map((pr) => ({
      number: pr.number,
      title: pr.title,
      author: authorOf(pr),
      url: pr.url,
      mergedAt: pr.mergedAt!,
    }));
}

export interface PRsByAuthor {
  open: PullRequest[];
  merged: MergedPullRequest[];
}

/** Get open and merged PRs for a single author (GitHub login). Comparison is case-insensitive. */
export async function getPRsByAuthor(username: string): Promise<PRsByAuthor> {
  const lower = username.toLowerCase();
  const [organized, merged] = await Promise.all([getOrganizedPRs(), getMergedPRs()]);
  const open = organized.topByVotes.filter((pr) => pr.author.toLowerCase() === lower);
  const mergedByAuthor = merged.filter((pr) => pr.author.toLowerCase() === lower);
  return { open, merged: mergedByAuthor };
}

/**
 * The repository's current star count. Stars are public, so this works
 * without a token too, within GitHub's smaller limit for anonymous requests.
 */
export async function getStarCount(): Promise<number> {
  const [, repo] = GITHUB_REPO.split("/");
  const token = await getGitHubToken(repo);
  const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }
  const { stargazers_count } = (await response.json()) as { stargazers_count: number };
  return stargazers_count;
}
