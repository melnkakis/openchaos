"use client";

import { useRef, useState } from "react";

const LINES = [
  "It looks like you're wondering what OpenChaos is! Would you like help with that? 📎",
  "OpenChaos is a GitHub repository that anyone can change. Open a pull request, and everyone votes on it with 👍 or 👎.",
  "Every week, the pull request with the most votes is merged and goes live. No roadmap, no boss. Just votes.",
  "In its first year, the votes turned one website into ASCII art, a newspaper, Web 2.0, vaporwave and a museum. Someone even proposed shutting it all down. The vote said no.",
  "This year, OpenChaos becomes a game, and you choose which one. Build an entry for the jam, or vote for your favourite!",
];

/** A button that opens Clippy, who explains OpenChaos one speech bubble at a time. */
export function WhatIsOpenChaos() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [line, setLine] = useState(0);
  const last = line === LINES.length - 1;

  const open = () => {
    setLine(0);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" className="y2-button y2-whatis" onClick={open}>
        📎 What is OpenChaos?
      </button>
      <dialog ref={dialog} className="y2-clippy" aria-labelledby="y2-clippy-says" onClose={() => setLine(0)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small fixed-size image that needs no resizing */}
        <img src="/clippy.png" alt="Clippy, the paperclip" className="y2-clippy-image" />
        <div className="y2-clippy-bubble">
          <p id="y2-clippy-says" aria-live="polite">
            {LINES[line]}
          </p>
          <div className="y2-clippy-actions">
            <span className="y2-small">
              {line + 1} of {LINES.length}
            </span>
            {last ? (
              <button type="button" className="y2-button" onClick={close} autoFocus>
                Got it
              </button>
            ) : (
              <button type="button" className="y2-button" onClick={() => setLine(line + 1)} autoFocus>
                Next →
              </button>
            )}
          </div>
        </div>
        <button type="button" className="y2-clippy-close" onClick={close} aria-label="Close">
          ✕
        </button>
      </dialog>
    </>
  );
}
