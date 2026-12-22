"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./product-led.module.css";

// The mountains drift against the pointer and sink slower than the page on scroll; a sharper copy of the
// photo shows through a soft light that follows the pointer. Everything eases toward its target.
const SHIFT_X = 22;
const SHIFT_Y = 12;
const SCROLL_SHIFT = 90;
const BACKDROP_TAU = 0.22;
const LIGHT_TAU = 0.09;

export default function HeroBackdrop() {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const hero = backdrop?.parentElement;
    if (!backdrop || !hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: 0, y: 0, scroll: 0, light: 0, lx: 0, ly: 0 };
    const current = { ...target };
    let frame = 0;
    let last = 0;

    const write = () => {
      backdrop.style.setProperty("--bg-x", `${(-current.x * SHIFT_X).toFixed(2)}px`);
      backdrop.style.setProperty("--bg-y", `${(-current.y * SHIFT_Y + current.scroll * SCROLL_SHIFT).toFixed(2)}px`);
      backdrop.style.setProperty("--light", current.light.toFixed(3));
      backdrop.style.setProperty("--light-x", `${current.lx.toFixed(1)}px`);
      backdrop.style.setProperty("--light-y", `${current.ly.toFixed(1)}px`);
    };

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const slow = 1 - Math.exp(-dt / BACKDROP_TAU);
      const fast = 1 - Math.exp(-dt / LIGHT_TAU);
      let moving = false;
      for (const key of Object.keys(target) as (keyof typeof target)[]) {
        const rate = key === "lx" || key === "ly" ? fast : slow;
        const gap = target[key] - current[key];
        const settled = Math.abs(gap) < (key === "lx" || key === "ly" ? 0.5 : 0.001);
        current[key] = settled ? target[key] : current[key] + gap * rate;
        moving ||= !settled;
      }
      write();
      frame = moving ? window.requestAnimationFrame(step) : 0;
    };
    const run = () => {
      if (frame) return;
      last = performance.now();
      frame = window.requestAnimationFrame(step);
    };

    const readScroll = () => Math.max(0, Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)));
    const onScroll = () => {
      const scroll = readScroll();
      if (scroll === target.scroll) return;
      target.scroll = scroll;
      run();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const area = hero.getBoundingClientRect();
      const box = backdrop.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((event.clientX - area.left) / area.width) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((event.clientY - area.top) / area.height) * 2 - 1));
      // The light is placed in the backdrop's own (unscaled) box, which is what its mask is laid out in.
      const lx = ((event.clientX - box.left) / box.width) * backdrop.offsetWidth;
      const ly = ((event.clientY - box.top) / box.height) * backdrop.offsetHeight;
      if (target.light === 0 && current.light < 0.05) Object.assign(current, { lx, ly });
      Object.assign(target, { lx, ly, light: 1 });
      run();
    };
    const onLeave = () => {
      Object.assign(target, { x: 0, y: 0, light: 0 });
      run();
    };

    current.scroll = target.scroll = readScroll();
    write();
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={backdropRef} className={styles.mountains} aria-hidden="true">
      <div className={styles.mountainDrift}>
        <Image className={styles.mountainImg} src="/hero-alpenglow.webp" alt="" width={1860} height={846} sizes="100vw" loading="eager" />
        <Image className={styles.mountainLight} src="/hero-alpenglow.webp" alt="" width={1860} height={846} sizes="100vw" loading="eager" />
      </div>
    </div>
  );
}
