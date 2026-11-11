"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Grip, X } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

const zoomLevels = [1.5, 2, 3, 4, 6];

export function MagnifierLens() {
  const { settings, updateSettings } = useApp();
  const [position, setPosition] = useState({ x: 120, y: 160 });
  const lens = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const zoom = zoomLevels.includes(settings.magnifierZoom) ? settings.magnifierZoom : 2;

  function move(x: number, y: number) {
    if (!lens.current) return;
    setPosition({
      x: Math.max(0, Math.min(window.innerWidth - lens.current.offsetWidth, x)),
      y: Math.max(0, Math.min(window.innerHeight - lens.current.offsetHeight, y)),
    });
  }

  useEffect(() => {
    if (!settings.magnifierActive) return;
    const clamp = () => {
      const bounds = lens.current?.getBoundingClientRect();
      if (bounds) move(bounds.left, bounds.top);
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, [settings.magnifierActive]);

  useEffect(() => {
    if (!settings.magnifierActive) return;
    const source = document.getElementById("page-content");
    const target = preview.current;
    if (!source || !target) return;

    let frame = 0;
    let pairs: [HTMLElement, HTMLElement][] = [];
    let dirty = true;

    function render() {
      frame = 0;
      if (!source || !target) return;
      if (dirty) {
        const copy = source.cloneNode(true) as HTMLElement;
        copy.removeAttribute("id");

        pairs = [];
        const originals = source.querySelectorAll("*");
        copy.querySelectorAll("*").forEach((element, index) => {
          const original = originals[index];
          if (element instanceof HTMLElement && element.id) element.id = "magnified-" + element.id;
          if (element instanceof HTMLElement && original instanceof HTMLElement) {
            pairs.push([original, element]);
          }
        });
        copy.querySelectorAll("script, style, link, iframe, object, embed, dialog").forEach((element) => element.remove());
        target.replaceChildren(copy);
        dirty = false;
      }
      pairs.forEach(([original, copy]) => {
        if (original.scrollLeft !== copy.scrollLeft) copy.scrollLeft = original.scrollLeft;
        if (original.scrollTop !== copy.scrollTop) copy.scrollTop = original.scrollTop;
        if (original instanceof HTMLInputElement && copy instanceof HTMLInputElement) {
          if (original.type !== "file") copy.value = original.value;
          copy.checked = original.checked;
        }
        if (original instanceof HTMLTextAreaElement && copy instanceof HTMLTextAreaElement) copy.value = original.value;
        if (original instanceof HTMLSelectElement && copy instanceof HTMLSelectElement) copy.selectedIndex = original.selectedIndex;
        if (original instanceof HTMLCanvasElement && copy instanceof HTMLCanvasElement) {
          copy.getContext("2d")?.drawImage(original, 0, 0);
        }
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    const observer = new MutationObserver(() => {
      dirty = true;
      schedule();
    });
    observer.observe(source, { subtree: true, childList: true, attributes: true, characterData: true });
    render();
    source.addEventListener("input", schedule);
    source.addEventListener("change", schedule);
    source.addEventListener("scroll", schedule, true);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      source.removeEventListener("input", schedule);
      source.removeEventListener("change", schedule);
      source.removeEventListener("scroll", schedule, true);
      target.replaceChildren();
    };
  }, [settings.magnifierActive]);

  useEffect(() => {
    if (!settings.magnifierActive) return;
    const source = document.getElementById("page-content");
    const target = preview.current;
    const windowElement = viewport.current;
    if (!source || !target || !windowElement) return;

    const align = () => {
      const page = source.getBoundingClientRect();
      const glass = windowElement.getBoundingClientRect();
      target.style.width = `${page.width}px`;
      target.style.transform = `translate(${(page.left - glass.left) * zoom - (zoom - 1) * glass.width / 2}px, ${(page.top - glass.top) * zoom - (zoom - 1) * glass.height / 2}px) scale(${zoom})`;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(source);
    observer.observe(windowElement);
    window.addEventListener("scroll", align, { passive: true });
    window.addEventListener("resize", align);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", align);
      window.removeEventListener("resize", align);
    };
  }, [position, settings.magnifierActive, zoom]);

  if (!settings.magnifierActive) return null;

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    drag.current = { x: event.clientX - position.x, y: event.clientY - position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveWithKeys(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, [number, number]> = {
      ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0],
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    move(position.x + offset[0], position.y + offset[1]);
  }

  return (
    <section ref={lens} aria-label="Page magnifier" className="magnifier" style={{ left: position.x, top: position.y }}>
      <div className="magnifier-toolbar">
        <button type="button" className="magnifier-grip" aria-label="Move magnifier with arrow keys"
          onPointerDown={startDrag}
          onPointerMove={(event) => {
            if (drag.current) move(event.clientX - drag.current.x, event.clientY - drag.current.y);
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={moveWithKeys}>
          <Grip size={16} aria-hidden="true" /> Magnifier
        </button>
        <button type="button" aria-label={`Change magnification, currently ${zoom} times`}
          onClick={() => updateSettings({ magnifierZoom: zoomLevels[(zoomLevels.indexOf(zoom) + 1) % zoomLevels.length] })}>
          {zoom}×
        </button>
        <button type="button" aria-label="Close magnifier" onClick={() => updateSettings({ magnifierActive: false })}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div ref={viewport} className="magnifier-window" aria-hidden="true">
        <div ref={preview} className="magnifier-preview" inert />
      </div>
    </section>
  );
}
