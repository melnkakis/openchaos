// The Year 2 game jam's rules, as the weekly merge applies them. Kept apart
// from automerge.yml so they can be tested without touching GitHub:
//   node --test .github/scripts/

/** The label that marks a pull request as a jam entry. */
export const JAM_LABEL = "game-proposal";
/** Entries freeze and the voting week begins. */
export const VOTING_OPENS = Date.parse("2027-01-30T19:00:00Z");
/** Voting closes, and the winner is the next merge. */
export const VOTING_CLOSES = Date.parse("2027-02-06T19:00:00Z");
/**
 * How long after voting closes a run still counts the jam. GitHub starts
 * scheduled runs late, sometimes by hours, and a maintainer may rerun a
 * failed count by hand; a week later, normal merges take over.
 */
export const COUNTING_LASTS = 6 * 24 * 60 * 60 * 1000;
/** Marks the freeze comment, so a later run can find the commit it froze. */
export const FREEZE_MARK = "openchaos-jam-freeze";

/**
 * Where the jam stands at a moment:
 * building (no merges), voting (no merges, entries frozen),
 * counting (only entries can win), or after (weekly merges as before).
 */
export function phase(now) {
  if (now < VOTING_OPENS) return "building";
  if (now < VOTING_CLOSES) return "voting";
  if (now < VOTING_CLOSES + COUNTING_LASTS) return "counting";
  return "after";
}

export function isEntry(labels) {
  return labels.some((label) => (typeof label === "string" ? label : label.name) === JAM_LABEL);
}

/**
 * An entry's score: the 👍 cast during the voting week. Votes from before it
 * don't count, so an entry opened early gains nothing from the head start, and
 * 👎 don't count at all, so rival teams can't sink each other.
 */
export function jamVotes(reactions) {
  return reactions.filter((r) => {
    if (r.content !== "+1") return false;
    const at = Date.parse(r.created_at);
    return at >= VOTING_OPENS && at < VOTING_CLOSES;
  }).length;
}

export function freezeComment(sha) {
  return [
    "Pencils down, the building's done: the voting week has now begun!",
    "",
    `This entry is frozen at ${sha}. Any change from here on takes it out of the running.`,
    "",
    `<!-- ${FREEZE_MARK} sha=${sha} -->`,
  ].join("\n");
}

/**
 * Only these can write a freeze comment that counts: the merge workflow (a bot
 * or the owner's token) or the people who run the repository. An entrant can
 * copy the comment, but not these.
 */
const TRUSTED = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

/** The commit an entry was frozen at, from the newest trusted freeze comment; null if none. */
export function frozenSha(comments) {
  const pattern = new RegExp(`<!-- ${FREEZE_MARK} sha=([0-9a-f]{7,40}) -->`);
  for (let i = comments.length - 1; i >= 0; i--) {
    const comment = comments[i];
    const trusted = comment.user?.type === "Bot" || TRUSTED.has(comment.author_association);
    if (!trusted) continue;
    const match = pattern.exec(comment.body ?? "");
    if (match) return match[1];
  }
  return null;
}
