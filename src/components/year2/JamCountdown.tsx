"use client";

import { useSyncExternalStore } from "react";
import { VOTING_CLOSES } from "../../../.github/scripts/jam.mjs";

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);
// The server can't know the visitor's clock, so it renders placeholders and the browser fills them in.
const notYetKnown = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

export function JamCountdown() {
  const now = useSyncExternalStore(subscribe, nowInSeconds, notYetKnown);
  const left = now === null ? null : Math.max(0, VOTING_CLOSES / 1000 - now);

  if (left === 0) {
    return (
      <p className="y2-countdown">
        <span className="y2-countdown-label">The jam is closed</span>
        <span className="y2-countdown-time">The game is chosen</span>
      </p>
    );
  }

  const days = left === null ? "--" : String(Math.floor(left / 86400));
  const clock =
    left === null ? "--:--:--" : `${pad(Math.floor((left % 86400) / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;

  return (
    <p className="y2-countdown" aria-live="off">
      <span className="y2-countdown-label">The next merge in</span>
      <span className="y2-countdown-time">
        {days} {days === "1" ? "day" : "days"} {clock}
      </span>
    </p>
  );
}
