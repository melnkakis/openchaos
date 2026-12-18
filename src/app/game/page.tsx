import Link from "next/link";
import { display } from "../year2Font";
import "../year-2.css";

export const metadata = {
  title: "OpenChaos: the game",
  description: "The game the community votes in will live here.",
};

export default function GamePage() {
  return (
    <div className={`y2 ${display.variable}`}>
      <div className="y2-tape" aria-hidden="true">
        <div className="y2-tape-text">{"RESERVED FOR THE WINNER 🚧 NO GAME YET 🚧 ".repeat(8)}</div>
      </div>
      <main>
        <section className="y2-section">
          <h2>No game here. Yet.</h2>
          <p>
            This is an empty lot with a sign on it. It belongs to whichever game wins the Year 2 jam on Saturday 6 February at
            19:00 UTC. Until then, the only thing to play here is politics.
          </p>
          <p>
            Every jam entry fills the same <code>game/</code> folder. Only the winner moves in, and from then on, we all build on it
            together, one weekly merge at a time.
          </p>
          <p className="y2-rule">Want this page to be yours? Open a pull request.</p>
          <nav className="y2-buttons">
            <Link className="y2-button" href="/">
              ← Back to the construction site
            </Link>
          </nav>
        </section>
      </main>
    </div>
  );
}
