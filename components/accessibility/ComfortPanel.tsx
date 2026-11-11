"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ComfortControls } from "./ComfortControls";

export function ComfortPanel() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.code === "KeyC") {
        event.preventDefault();
        if (open) close();
        else setOpen(true);
      } else if (open && event.key === "Escape" && (event.target as Element | null)?.closest("#comfort-panel")) {
        event.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  useEffect(() => { if (open) heading.current?.focus(); }, [open]);

  return (
    <>
      <button type="button" ref={trigger} className="comfort-trigger btn btn-primary" aria-expanded={open}
        aria-controls={open ? "comfort-panel" : undefined} aria-keyshortcuts="Alt+C"
        onClick={() => open ? close() : setOpen(true)}>
        <SlidersHorizontal size={20} aria-hidden="true" /> Comfort
      </button>
      {open && (
        <aside className="comfort-panel" id="comfort-panel" aria-labelledby="comfort-title">
          <header className="comfort-panel-heading">
            <h2 id="comfort-title" tabIndex={-1} ref={heading}>Make it comfortable</h2>
            <button type="button" className="btn btn-secondary" onClick={close}>Done</button>
          </header>
          <p className="muted">Changes save on this device. Press Alt+C to close.</p>
          <ComfortControls />
        </aside>
      )}
    </>
  );
}
