import { getAllPRs } from "@/lib/github";
import { jamEntries, VOTING_OPENS, type JamEntry } from "@/lib/jam";

const REPO = "https://github.com/melnkakis/openchaos";

/** Reads the entries and the time together, so the page never mixes two moments. */
async function loadEntries(): Promise<{ entries: JamEntry[] | null; voting: boolean }> {
  const now = Date.now();
  try {
    return { entries: jamEntries(await getAllPRs(), now), voting: now >= VOTING_OPENS };
  } catch (error) {
    console.error("Failed to load the jam entries:", error);
    return { entries: null, voting: now >= VOTING_OPENS };
  }
}

export async function JamEntries() {
  const { entries, voting } = await loadEntries();

  return (
    <section className="y2-section y2-entries">
      <h2>The entries</h2>
      {entries === null ? (
        <p>The entries couldn&apos;t be loaded from GitHub just now. Try again in a minute.</p>
      ) : entries.length === 0 ? (
        <div className="y2-entries-empty">
          <p>
            <strong>No entries yet.</strong> The first pull request labelled <code>game-proposal</code> will appear here.
          </p>
          <a className="y2-button" href={`${REPO}/compare`}>
            Be the first
          </a>
        </div>
      ) : (
        <>
          <p className="y2-small">
            In random order, so nobody is always first.{" "}
            {voting ? "Votes counted this week only." : "Voting opens on Saturday 30 January, 19:00 UTC."}
          </p>
          <ul className="y2-entries-list">
            {entries.map(({ pull, demo, votes }) => (
              <li key={pull.number} className="y2-entry">
                <a className="y2-entry-title" href={pull.url}>
                  #{pull.number} {pull.title}
                </a>
                {pull.pitch && <p className="y2-entry-pitch">{pull.pitch}</p>}
                <span className="y2-entry-meta">
                  by {pull.author}
                  {votes !== null && ` · 👍 ${votes} this week`}
                </span>
                <span className="y2-entry-actions">
                  {demo ? (
                    <a className="y2-button y2-button-game" href={demo}>
                      ▶ Play
                    </a>
                  ) : (
                    <span className="y2-small">Demo coming soon</span>
                  )}
                  <a className="y2-button" href={pull.url}>
                    Vote on GitHub
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
