"use client";

import { useEffect } from "react";

// Time constant of the easing, in seconds: the eased value covers about 63% of the remaining distance in this time.
const EASE_SECONDS = 0.4;
// How far each technology row travels while the block crosses the viewport, as a share of the row's width.
const ROW_TRAVEL_PERCENT = 9;
// A process step is marked once its number rises above this point of the viewport (0 = top, 1 = bottom).
const STEP_LINE = 0.62;
// Project cards stack only where a whole card fits on screen; keep in step with product-led.module.css.
const STACK_QUERY = "(min-width: 1024px) and (min-height: 600px)";
// How much a project card shrinks while the next card covers it.
const CARD_SHRINK = 0.05;

type Track = { read: () => number; write: (value: number) => void; current: number; target: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Scroll-linked motion on the homepage. Each track turns the scroll position into a 0–1 value and eases toward it,
 * so wheel steps become one smooth movement instead of a jump.
 *  - `[data-scroll-rows]`: the two technology rows slide in opposite directions (skipped for reduced motion).
 *  - `[data-scroll-steps]`: a line grows through the process numbers and marks each step it reaches.
 *  - `[data-scroll-stack]`: sticky project cards shrink and dim while the next card covers them (skipped for reduced motion).
 *  - `[data-tilt]`: project covers lean toward a fine pointer (skipped for reduced motion).
 *  - `[data-scroll-stack] > li`: marked `data-seen` once in view, so the cover's floating tags pop in (skipped for reduced motion).
 */
export default function ScrollMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tracks: Track[] = [];
    const cleanups: (() => void)[] = [];

    const rows = document.querySelector<HTMLElement>("[data-scroll-rows]");
    const [firstRow, secondRow] = rows ? Array.from(rows.children) as HTMLElement[] : [];
    if (rows && firstRow && secondRow && !reduceMotion) {
      tracks.push({
        current: 0,
        target: 0,
        read: () => {
          const box = rows.getBoundingClientRect();
          return clamp((window.innerHeight - box.top) / (window.innerHeight + box.height));
        },
        write: (progress) => {
          firstRow.style.transform = `translate3d(${(-progress * ROW_TRAVEL_PERCENT).toFixed(3)}%, 0, 0)`;
          secondRow.style.transform = `translate3d(${(-(1 - progress) * ROW_TRAVEL_PERCENT).toFixed(3)}%, 0, 0)`;
        },
      });
    }

    const steps = document.querySelector<HTMLElement>("[data-scroll-steps]");
    const marks = steps ? Array.from(steps.querySelectorAll<HTMLElement>(":scope > li > span")) : [];
    if (steps && marks.length > 1) {
      // Number centres, measured from the top of the list. Offsets ignore the reveal translate on each step, which
      // also makes the step the offset parent while it plays, so add offsets up to the list.
      const offsetWithin = (element: HTMLElement) => {
        let top = 0;
        for (let node: HTMLElement | null = element; node && node !== steps; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
        return top;
      };
      let centers: number[] = [];
      const measure = () => {
        centers = marks.map((mark) => offsetWithin(mark) + mark.offsetHeight / 2);
        steps.style.setProperty("--track-start", `${centers[0]}px`);
        steps.style.setProperty("--track-length", `${centers[centers.length - 1] - centers[0]}px`);
      };
      measure();
      const resize = new ResizeObserver(() => { measure(); requestFrame(); });
      resize.observe(steps);
      cleanups.push(() => resize.disconnect());
      steps.dataset.tracking = "";

      tracks.push({
        current: 0,
        target: 0,
        read: () => {
          const span = centers[centers.length - 1] - centers[0];
          const line = window.innerHeight * STEP_LINE - steps.getBoundingClientRect().top;
          return span > 0 ? clamp((line - centers[0]) / span) : 0;
        },
        write: (progress) => {
          steps.style.setProperty("--track-fill", progress.toFixed(4));
          // A number lights up as soon as the line touches its circle.
          const lineEnd = centers[0] + progress * (centers[centers.length - 1] - centers[0]);
          marks.forEach((mark, index) => mark.parentElement?.toggleAttribute("data-reached", progress > 0 && centers[index] - mark.offsetHeight / 2 <= lineEnd));
        },
      });
    }

    // Selected projects: while a card is being covered by the next one it shrinks and dims a little.
    const stack = document.querySelector<HTMLElement>("[data-scroll-stack]");
    const items = stack ? Array.from(stack.children) as HTMLElement[] : [];
    const stacking = window.matchMedia(STACK_QUERY);
    let slot = 0;
    let tops: number[] = [];
    const measureStack = () => {
      if (!stack || !items.length) return;
      slot = items[0].offsetHeight + (parseFloat(getComputedStyle(stack).rowGap) || 0);
      tops = items.map((item) => parseFloat(getComputedStyle(item).top) || 0);
    };
    if (stack && items.length > 1) {
      measureStack();
      const restack = () => { measureStack(); requestFrame(); };
      const resize = new ResizeObserver(restack);
      resize.observe(stack);
      stacking.addEventListener("change", restack);
      cleanups.push(() => { resize.disconnect(); stacking.removeEventListener("change", restack); });

      if (!reduceMotion) {
        const cards = items.map((item) => item.firstElementChild as HTMLElement);
        const travel = () => (items.length - 1) * slot;
        tracks.push({
          current: 0,
          target: 0,
          // Share of the whole stack that has scrolled past the first card's stuck position.
          read: () => (stacking.matches && travel() > 0 ? clamp((tops[0] - stack.getBoundingClientRect().top) / travel()) : 0),
          write: (progress) => {
            const listTop = tops[0] - progress * travel();
            const height = items[0].offsetHeight;
            cards.forEach((card, index) => {
              const next = index + 1;
              const covered = next < items.length && stacking.matches
                ? clamp((tops[index] + height - (listTop + next * slot)) / (tops[index] + height - tops[next]))
                : 0;
              card.style.transform = covered ? `scale(${(1 - covered * CARD_SHRINK).toFixed(4)})` : "";
              card.style.setProperty("--sink", covered.toFixed(3));
            });
          },
        });
      }

      // Keyboard focus on a covered card: bring that card back to its slot, with the next card still below it.
      const onFocus = (event: FocusEvent) => {
        // Only keyboard focus: a mouse click also focuses the link, and must not scroll the page under the pointer.
        if (!stacking.matches || !(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
        const index = items.findIndex((item) => item.contains(event.target as Node));
        if (index < 0) return;
        window.scrollTo({ top: stack.getBoundingClientRect().top + window.scrollY + index * slot - tops[index] });
      };
      stack.addEventListener("focusin", onFocus);
      cleanups.push(() => stack.removeEventListener("focusin", onFocus));
    }

    // Each project card's floating tags pop in the first time the card is well into view.
    const cards = document.querySelectorAll<HTMLElement>("[data-scroll-stack] > li");
    if (!reduceMotion && cards.length && "IntersectionObserver" in window) {
      const seen = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.seen = "true";
          seen.unobserve(entry.target);
        }
      }, { threshold: 0.45 });
      for (const card of cards) {
        card.dataset.seen = "false";
        seen.observe(card);
      }
      cleanups.push(() => {
        seen.disconnect();
        for (const card of cards) delete card.dataset.seen;
      });
    }

    // Project covers lean toward the pointer, and a small "View case study" pill follows it.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!reduceMotion) {
      for (const visual of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
        const move = (event: PointerEvent) => {
          if (!finePointer.matches) return;
          const box = visual.getBoundingClientRect();
          const x = event.clientX - box.left;
          const y = event.clientY - box.top;
          visual.style.setProperty("--tilt-x", ((x / box.width - 0.5) * 2).toFixed(3));
          visual.style.setProperty("--tilt-y", ((y / box.height - 0.5) * 2).toFixed(3));
          visual.style.setProperty("--mx", `${x.toFixed(1)}px`);
          visual.style.setProperty("--my", `${y.toFixed(1)}px`);
        };
        const leave = () => {
          visual.style.setProperty("--tilt-x", "0");
          visual.style.setProperty("--tilt-y", "0");
        };
        visual.addEventListener("pointermove", move);
        visual.addEventListener("pointerleave", leave);
        // The CSS hides the cursor and shows the pill only once the pill can follow the pointer.
        visual.dataset.tiltReady = "";
        cleanups.push(() => {
          visual.removeEventListener("pointermove", move);
          visual.removeEventListener("pointerleave", leave);
          delete visual.dataset.tiltReady;
        });
      }
    }

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      const ease = reduceMotion ? 1 : 1 - Math.exp(-elapsed / EASE_SECONDS);
      let moving = false;
      for (const track of tracks) {
        track.target = track.read();
        const gap = track.target - track.current;
        track.current = Math.abs(gap) < 0.0004 ? track.target : track.current + gap * ease;
        if (track.current !== track.target) moving = true;
        track.write(track.current);
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    function requestFrame() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    // Start where the page already is, without easing in from zero.
    for (const track of tracks) {
      track.current = track.target = track.read();
      track.write(track.current);
    }

    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestFrame);
      window.removeEventListener("resize", requestFrame);
      cleanups.forEach((cleanup) => cleanup());
      if (steps) delete steps.dataset.tracking;
    };
  }, []);

  return null;
}
