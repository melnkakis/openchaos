#!/usr/bin/env node
// Sums up OpenChaos's first year into src/data/year-1.json, for the homepage's
// year in review and credits. It reads every pull request and every vote from
// GitHub, but saves only the results: totals, highlights, records, the merges
// and the credits. Who cast which vote is never saved; each vote is already
// public on GitHub, and nobody needs them gathered into one file.
//
// Year one is over, so this runs by hand, with a token that can read public
// repositories:
//   GITHUB_TOKEN=$(gh auth token) node scripts/collect-year-1.mjs

import { writeFile, mkdir } from "node:fs/promises";

const OWNER = "melnkakis";
const REPO = "openchaos";
const OUTPUT = new URL("../src/data/year-1.json", import.meta.url);
/** PR #2, "Vote to shut it down": the community's first and most famous decision. */
const SHUT_IT_DOWN = 2;
/** In the credits, a pull request that wasn't merged counts as a quarter of a merge. */
const UNMERGED_WEIGHT = 0.25;
/** All of someone's unmerged pull requests together count for at most one merge, so opening many can't outweigh merging. */
const UNMERGED_CAP = 1;

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error("Set GITHUB_TOKEN to a token that can read public repositories.");
  process.exit(1);
}

async function graphql(query, variables) {
  // GitHub sometimes answers a large query with a 502 page; a short wait and a retry gets through.
  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });
    const text = await response.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      if (attempt < 6) {
        await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
        continue;
      }
      throw new Error(`GitHub answered ${response.status} with a page that isn't JSON`);
    }
    if (!response.ok || body.errors) {
      throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(body.errors ?? body)}`);
    }
    return body.data;
  }
}

const VOTE = { THUMBS_UP: 1, THUMBS_DOWN: -1 };

const PULLS = `
  query ($owner: String!, $repo: String!, $after: String) {
    repository(owner: $owner, name: $repo) {
      stargazerCount
      pullRequests(first: 10, after: $after, orderBy: { field: CREATED_AT, direction: ASC }) {
        pageInfo { hasNextPage endCursor }
        nodes {
          number title state createdAt mergedAt closedAt
          author { login __typename }
          comments { totalCount }
          reactions(first: 100) {
            pageInfo { hasNextPage endCursor }
            nodes { content createdAt user { login } }
          }
        }
      }
    }
  }`;

const MORE_REACTIONS = `
  query ($owner: String!, $repo: String!, $number: Int!, $after: String) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $number) {
        reactions(first: 100, after: $after) {
          pageInfo { hasNextPage endCursor }
          nodes { content createdAt user { login } }
        }
      }
    }
  }`;

function votesFrom(nodes) {
  return nodes
    .filter((r) => r.content in VOTE && r.user)
    .map((r) => ({ voter: r.user.login, vote: VOTE[r.content], at: r.createdAt }));
}

const pulls = [];
let stars = 0;
let after = null;
do {
  const { repository } = await graphql(PULLS, { owner: OWNER, repo: REPO, after });
  stars = repository.stargazerCount;
  for (const pr of repository.pullRequests.nodes) {
    const votes = votesFrom(pr.reactions.nodes);
    let page = pr.reactions.pageInfo;
    while (page.hasNextPage) {
      const more = await graphql(MORE_REACTIONS, { owner: OWNER, repo: REPO, number: pr.number, after: page.endCursor });
      const reactions = more.repository.pullRequest.reactions;
      votes.push(...votesFrom(reactions.nodes));
      page = reactions.pageInfo;
    }
    pulls.push({
      number: pr.number,
      title: pr.title,
      author: pr.author?.login ?? null,
      authorIsBot: pr.author?.__typename === "Bot",
      state: pr.state,
      createdAt: pr.createdAt,
      mergedAt: pr.mergedAt,
      closedAt: pr.closedAt,
      comments: pr.comments.totalCount,
      votes,
    });
  }
  after = repository.pullRequests.pageInfo.hasNextPage ? repository.pullRequests.pageInfo.endCursor : null;
} while (after);

// Pull requests opened by bots, such as Vercel's, aren't part of the story.
const people = pulls.filter((p) => !p.authorIsBot);
const summary = summarize(people, stars);
await mkdir(new URL(".", OUTPUT), { recursive: true });
await writeFile(OUTPUT, JSON.stringify({ collectedAt: new Date().toISOString(), ...summary }, null, 1) + "\n");
console.log(`${summary.opened} pull requests, ${summary.votes} votes by ${summary.voters} voters, ${summary.stars} stars`);

function summarize(pulls, stars) {
  const tallies = pulls.map((p) => {
    const up = p.votes.filter((v) => v.vote > 0).length;
    const down = p.votes.filter((v) => v.vote < 0).length;
    return { number: p.number, title: p.title, merged: p.mergedAt !== null, up, down };
  });
  const best = (list, better) => list.reduce((top, t) => (top === null || better(t, top) ? t : top), null);
  const net = (t) => t.up - t.down;

  const perDay = new Map();
  for (const vote of pulls.flatMap((p) => p.votes)) {
    const date = vote.at.slice(0, 10);
    perDay.set(date, (perDay.get(date) ?? 0) + 1);
  }
  const busiest = [...perDay].reduce((top, [date, votes]) => (top === null || votes > top.votes ? { date, votes } : top), null);
  const discussed = best(pulls, (a, b) => a.comments > b.comments);

  return {
    stars,
    opened: pulls.length,
    merged: pulls.filter((p) => p.mergedAt).length,
    votes: pulls.reduce((n, p) => n + p.votes.length, 0),
    voters: new Set(pulls.flatMap((p) => p.votes.map((v) => v.voter))).size,
    contributors: new Set(pulls.map((p) => p.author).filter(Boolean)).size,
    comments: pulls.reduce((n, p) => n + p.comments, 0),
    mostLoved: best(tallies, (a, b) => net(a) > net(b)),
    mostRejected: best(tallies, (a, b) => net(a) < net(b)),
    // The most votes on the losing side: a PR many people loved and many people fought.
    mostControversial: best(
      tallies.filter((t) => t.number !== SHUT_IT_DOWN),
      (a, b) => Math.min(a.up, a.down) > Math.min(b.up, b.down),
    ),
    shutItDown: tallies.find((t) => t.number === SHUT_IT_DOWN) ?? null,
    busiestDay: busiest,
    mostDiscussed: discussed && { number: discussed.number, title: discussed.title, comments: discussed.comments },
    merges: pulls
      .filter((p) => p.mergedAt)
      .sort((a, b) => a.mergedAt.localeCompare(b.mergedAt))
      .map((p) => ({ number: p.number, title: p.title, mergedAt: p.mergedAt })),
    credits: credits(pulls),
  };
}

function credits(pulls) {
  const merges = new Map();
  const opened = new Map();
  for (const pull of pulls) {
    if (!pull.author) continue;
    opened.set(pull.author, (opened.get(pull.author) ?? 0) + 1);
    if (pull.mergedAt) merges.set(pull.author, (merges.get(pull.author) ?? 0) + 1);
  }
  return [...opened]
    .map(([login, count]) => {
      const merged = merges.get(login) ?? 0;
      return { login, count, weight: merged + Math.min(UNMERGED_CAP, UNMERGED_WEIGHT * (count - merged)) };
    })
    .sort((a, b) => b.weight - a.weight || a.login.localeCompare(b.login));
}
