import Link from "next/link";
import { display } from "./year2Font";
import { ControlledChaos } from "@/components/ControlledChaos";
import { Crane } from "@/components/year2/Crane";
import { JamCountdown } from "@/components/year2/JamCountdown";
import { JamEntries } from "@/components/year2/JamEntries";
import { StarCount } from "@/components/year2/StarCount";
import { YearOneRadio } from "@/components/year2/YearOneRadio";
import { WhatIsOpenChaos } from "@/components/year2/WhatIsOpenChaos";
import { yearOne, type Credit, type Highlight as HighlightPull } from "@/lib/year1";
import "./year-2.css";

export const metadata = {
  title: "OpenChaos: Year 2, Game Edition, under construction",
  description: "OpenChaos turns one. In year two it becomes a game, and the community chooses which one.",
};

const REPO = "https://github.com/melnkakis/openchaos";
const DISCORD_INVITE = "https://discord.gg/PkxdY7wgK6";
const YEAR_ONE_PAGES = [
  { href: "/ascii", label: "ASCII" },
  { href: "/web2", label: "Web 2.0" },
  { href: "/newspaper", label: "Newspaper" },
  { href: "/vaporwave", label: "Vaporwave" },
  { href: "/museum", label: "Museum" },
];

const JAM = [
  { when: "Tue 5 January", what: "Year 2 begins. Build, and open your pull request whenever it's ready." },
  { when: "Until 30 January", what: "No merges. Keep improving your entry. Votes don't count yet." },
  { when: "Sat 30 January, 19:00 UTC", what: "Entries freeze. The voting week begins, and every entry starts at zero." },
  { when: "Sat 6 February, 19:00 UTC", what: "Voting closes. The winner is merged." },
  { when: "From Sat 13 February", what: "Weekly merges return, every Saturday, building on the winner." },
];

const PROMISES = [
  { icon: "🌱", title: "The winner lives on.", text: "Your game becomes OpenChaos itself, and the community keeps building it, week after week, all year." },
  { icon: "🖼️", title: "No entry is wasted.", text: "Every one gets a place in the jam gallery in the museum." },
  { icon: "💡", title: "Ideas come back.", text: "Anything from an entry that didn't win can be proposed into the winner later." },
  { icon: "🤝", title: "Teams are welcome.", text: "Join forces and build one thing together." },
  { icon: "🛠️", title: "Show what you can build in a month,", text: "with AI or by hand. Both are welcome." },
];

const number = new Intl.NumberFormat("en-US");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="y2-stat">
      <span className="y2-stat-value">{number.format(value)}</span>
      <span className="y2-stat-label">{label}</span>
    </div>
  );
}

function Highlight({ heading, pull }: { heading: string; pull: HighlightPull | null }) {
  if (!pull) return null;
  return (
    <a className="y2-highlight" href={`${REPO}/pull/${pull.number}`}>
      <span className="y2-highlight-heading">{heading}</span>
      <span className="y2-highlight-title">
        #{pull.number} {pull.title}
      </span>
      <span className="y2-highlight-score">
        👍 {number.format(pull.up)} · 👎 {number.format(pull.down)}
        {pull.merged ? " · merged" : " · never merged"}
      </span>
    </a>
  );
}

/** Names grow with what their owners did, so the most active builders stand out. */
function CreditNames({ credits, smallest, largest }: { credits: Credit[]; smallest: number; largest: number }) {
  const most = Math.max(1, ...credits.map((c) => c.weight));
  return (
    <ul className="y2-credits-names">
      {credits.map((c) => {
        const size = smallest + (largest - smallest) * Math.sqrt(c.weight / most);
        return (
          <li key={c.login} style={{ fontSize: `${size.toFixed(2)}em` }}>
            <a href={`https://github.com/${encodeURIComponent(c.login)}`}>{c.login}</a>
          </li>
        );
      })}
    </ul>
  );
}

export default function YearTwo() {
  const year = yearOne();

  return (
    <div className={`y2 ${display.variable}`}>
      <div className="y2-tape" aria-hidden="true">
        <div className="y2-tape-text">
          {"YEAR 2 UNDER CONSTRUCTION 🚧 THE CHAOS IS BEING RENOVATED 🚧 HARD HATS REQUIRED 🚧 ".repeat(4)}
        </div>
      </div>

      <div className="y2-news">
        <ControlledChaos />
      </div>

      <header className="y2-hero">
        <h1 className="y2-title">
          <Crane />
        </h1>
      </header>

      <main>
        <section className="y2-section y2-edition">
          <span className="y2-invader" aria-hidden="true">
            👾
          </span>
          <h2>Year 2: Game Edition</h2>

          <div className="y2-promise-kept">
            <figure className="y2-readme">
              <figcaption>OpenChaos repository README.md, a year ago</figcaption>
              <pre>
                {"## What Can Be Changed\n\nSomeone could submit a PR that:\n- Changes the UI completely\n- Adds a whole new feature\n- Removes something\n- Adds a backend/database\n"}
                <mark>
                  - Turns it into a game
                  <svg className="y2-arrow" viewBox="0 0 130 70" aria-hidden="true">
                    <path d="M4 6 C 60 0, 112 10, 108 44" />
                    <path d="M98 33 L108 46 L117 34" />
                  </svg>
                </mark>
              </pre>
            </figure>
            <div className="y2-aside">
              <JamCountdown />
              <div className="y2-github">
                <StarCount fallback={year.stars} />
                <a className="y2-button" href={REPO}>
                  View on GitHub
                </a>
              </div>
            </div>
            <div className="y2-statement-row">
              <p className="y2-statement">
                This year, it happens.
                <br />
                And you choose which game.
              </p>
              <WhatIsOpenChaos />
            </div>
          </div>

          <div className="y2-rule">
            <span className="y2-rule-label">The one rule</span>
            It&apos;s played together online, free, in the browser, and it&apos;s still worth playing when you&apos;re the only one
            online. It will be the starting point for everyone to iterate on. Unlike year one&apos;s website, it can have its own
            server and a database to keep its state. When you make it, think of the people
            who come after you, so it&apos;s easy for them to keep building your game.
          </div>

          <h3>The game jam</h3>
          <ol className="y2-steps">
            {JAM.map((step) => (
              <li key={step.when}>
                <span className="y2-steps-when">{step.when}</span>
                {step.what}
              </li>
            ))}
          </ol>

          <div className="y2-enter">
            <div className="y2-enter-how">
              <h3>How to enter</h3>
              <ol className="y2-enter-steps">
                <li>
                  Build a game that follows the one rule, in the <code>game/</code> folder, with a <code>Dockerfile</code> that starts
                  it on port 8080. Any language, any framework. Alone or as a team.{" "}
                  The full guide is{" "}
                  <strong>
                    <a href={`${REPO}/tree/main/game#readme`}>here</a>
                  </strong>
                  .
                </li>
                <li>
                  Open a pull request with a one-line <code>chaos-pitch</code>, and you&apos;ll get a link to a playable demo from
                  the maintainers for everyone to try.
                </li>
                <li>
                  Win the most votes in the voting week, from Saturday 30 January to Saturday 6 February, 19:00 UTC. Only votes cast
                  that week count. The winner moves into the repository and becomes the game of the year that everyone keeps
                  iterating on, week by week.
                </li>
              </ol>
              <nav className="y2-buttons">
                <a className="y2-button y2-button-game" href={DISCORD_INVITE}>
                  💬 Join the Discord
                </a>
              </nav>
            </div>
            <div>
              <h3>Why enter</h3>
              <ul className="y2-promises">
                {PROMISES.map((promise) => (
                  <li key={promise.title}>
                    <span className="y2-promise-icon" aria-hidden="true">
                      {promise.icon}
                    </span>
                    <span>
                      <strong>{promise.title}</strong> {promise.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <JamEntries />

        <section className="y2-section y2-review">
          <h2>2026, in review</h2>
          <div className="y2-stats">
            <Stat value={year.opened} label="pull requests" />
            <Stat value={year.merged} label="merged" />
            <Stat value={year.votes} label="votes cast" />
            <Stat value={year.voters} label="voters" />
            <Stat value={year.contributors} label="contributors" />
            <Stat value={year.stars} label="stars" />
          </div>
          <div className="y2-highlights">
            <Highlight heading="Most loved" pull={year.mostLoved} />
            <Highlight heading="The vote to end it all" pull={year.shutItDown} />
            <Highlight heading="Most controversial" pull={year.mostControversial} />
            <Highlight heading="Most rejected" pull={year.mostRejected} />
          </div>
          <h3>Records</h3>
          <ul className="y2-records">
            {year.busiestDay && (
              <li>
                <strong>Busiest day:</strong> {day(year.busiestDay.date)}, {number.format(year.busiestDay.votes)} votes in a single day
              </li>
            )}
            {year.mostDiscussed && (
              <li>
                <strong>Most discussed:</strong>{" "}
                <a href={`${REPO}/pull/${year.mostDiscussed.number}`}>
                  #{year.mostDiscussed.number} {year.mostDiscussed.title}
                </a>
                , {year.mostDiscussed.comments} comments
              </li>
            )}
            {year.merges.length > 0 && (
              <li>
                <strong>First merge:</strong>{" "}
                <a href={`${REPO}/pull/${year.merges[0].number}`}>#{year.merges[0].number}</a>, {day(year.merges[0].mergedAt)}.{" "}
                <strong>Last merge:</strong>{" "}
                <a href={`${REPO}/pull/${year.merges.at(-1)!.number}`}>#{year.merges.at(-1)!.number}</a>,{" "}
                {day(year.merges.at(-1)!.mergedAt)}
              </li>
            )}
            <li>
              <strong>{number.format(year.comments)} comments</strong> in all
            </li>
          </ul>

          <h3>What the votes built</h3>
          <ol className="y2-built">
            {year.merges.map((pull) => (
              <li key={pull.number}>
                <span className="y2-built-date">{day(pull.mergedAt)}</span>
                <a href={`${REPO}/pull/${pull.number}`}>
                  #{pull.number} {pull.title}
                </a>
              </li>
            ))}
          </ol>

          <h3>Visit the year-one pages</h3>
          <p>
            Most pages the community voted in are still standing. Some were voted away, like the{" "}
            <a href={`${REPO}/pull/47`}>IE6 GeoCities homepage</a>, and live on in the Git history. Let&apos;s bring them
            back after the game jam!
          </p>
          <nav className="y2-buttons">
            {YEAR_ONE_PAGES.map((page) => (
              <Link key={page.href} className="y2-button" href={page.href}>
                {page.label}
              </Link>
            ))}
            <YearOneRadio />
          </nav>
        </section>

        <section className="y2-section y2-credits">
          <h2>Year 1 Credits</h2>
          <p>Everyone who opened a pull request in OpenChaos&apos;s first year. The founders of Year 1.</p>
          <CreditNames credits={year.credits} smallest={0.9} largest={4} />
          <p className="y2-small y2-center">
            Rather not be listed? <a href={`${REPO}/issues/new`}>Open an issue</a> and you&apos;ll be taken off.
          </p>
        </section>
      </main>

      <footer className="y2-footer">
        <p>Everything here can be changed by a pull request (once the game voting ends). Including this page.</p>
        <a href={REPO}>github.com/melnkakis/openchaos</a>
      </footer>
    </div>
  );
}
