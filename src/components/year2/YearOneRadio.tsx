"use client";

import { useState } from "react";
import { MidiPlayer } from "@/components/MidiPlayer";
import "../../app/web2/gta-radio.css";

/** Year one's radio, which only appears, and only connects to its stream, when asked for. */
export function YearOneRadio() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="y2-button y2-radio" onClick={() => setOpen(true)} disabled={open}>
        📻 Tune in to year one&apos;s radio
      </button>
      {open && <MidiPlayer isOpen onClose={() => setOpen(false)} />}
    </>
  );
}
