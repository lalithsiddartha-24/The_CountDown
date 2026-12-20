"use client";

import { useEffect, useId, useRef } from "react";

// Projected latitude lines for a lightweight fallback, shared by every render.
const latitudes = Array.from({ length: 31 }, (_, i) => {
  const a = (i - 15) * Math.PI / 32;
  const x = 78 * Math.cos(a);
  const y = 78 * Math.sin(a);
  return `M${-x} ${y} Q0 ${y + x * .46} ${x} ${y}`;
}).join(" ");

export function Orbit({ elapsed }: { elapsed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const angle = (elapsed ?? 0) * 2 * Math.PI;
  useEffect(() => {
    const host = ref.current!;
    const story = host.closest<HTMLElement>(".welcome");
    // The workspace uses the SVG timeline without starting a WebGL render loop.
    if (!story) return;
    const media = matchMedia("(prefers-reduced-motion: no-preference)");
    let cleanup: (() => void) | undefined;
    let generation = 0;
    const setup = () => {
      cleanup?.();
      cleanup = undefined;
      const version = ++generation;
      if (!media.matches) return;
      void import("./orbit-renderer").then(({ mountGlobe }) => {
        if (version !== generation) return;
        const canvas = document.createElement("canvas");
        host.append(canvas);
        const globe = mountGlobe(canvas);
        if (!globe) { canvas.remove(); return; }

        let x = 0, y = 0, tx = 0, ty = 0, time = 0, last = 0, frame = 0;
        let visible = false, lost = false, scroll = 0;
        const readScroll = () => {
          const span = story.offsetHeight - innerHeight;
          scroll = Math.min(1, Math.max(0, scrollY / Math.max(1, span)));
        };
        readScroll();
        let position = scroll;
        window.addEventListener("scroll", readScroll, { passive: true });
        window.addEventListener("resize", readScroll);
        const draw = (now: number) => {
          const dt = Math.min((now - last) / 1000, .05);
          last = now;
          time += dt;
          const ease = 1 - Math.exp(-6 * dt);
          x += (tx - x) * ease;
          y += (ty - y) * ease;
          position += (scroll - position) * (1 - Math.exp(-12 * dt));
          globe.draw(x, y, time, position, elapsed ?? -1);
          frame = requestAnimationFrame(draw);
        };
        const sync = () => {
          cancelAnimationFrame(frame);
          const running = visible && !document.hidden && !lost;
          host.classList.toggle("rendered", running);
          if (running) frame = requestAnimationFrame(draw);
        };

        const onLoss = () => { lost = true; sync(); };
        const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const box = host.getBoundingClientRect();
          tx = (e.clientX - box.left) / box.width * 2 - 1;
          ty = (e.clientY - box.top) / box.height * 2 - 1;
        };
        const reset = () => { tx = ty = 0; };
        host.addEventListener("pointermove", move);
        host.addEventListener("pointerleave", reset);
        canvas.addEventListener("webglcontextlost", onLoss);
        document.addEventListener("visibilitychange", sync);
        observer.observe(host);
        cleanup = () => {
          window.removeEventListener("scroll", readScroll);
          window.removeEventListener("resize", readScroll);
          observer.disconnect();
          cancelAnimationFrame(frame);
          host.removeEventListener("pointermove", move);
          host.removeEventListener("pointerleave", reset);
          document.removeEventListener("visibilitychange", sync);
          canvas.removeEventListener("webglcontextlost", onLoss);
          host.classList.remove("rendered");
          globe.dispose();
          canvas.remove();
        };
      }).catch(() => { /* The SVG remains usable if the optional chunk fails. */ });
    };

    setup();
    media.addEventListener("change", setup);
    return () => { generation++; media.removeEventListener("change", setup); cleanup?.(); };
  }, [elapsed]);

  return (
    <div className="orbit" ref={ref} aria-hidden="true">
      <svg viewBox="-190 -120 380 240" fill="none">
        <defs>
          <radialGradient id={id} cx=".32" cy=".18" r=".84">
            <stop stopColor="#626469" /><stop offset=".55" stopColor="#141516" /><stop offset=".94" stopColor="#050505" /><stop offset="1" stopColor="#414345" />
          </radialGradient>
        </defs>
        <circle r="106" stroke="#808080" strokeDasharray="1 4.55" strokeWidth="4" opacity=".58" />
        <circle r="98" stroke="#434343" />
        {elapsed !== undefined && <>
          <circle r="98" pathLength="1" stroke="var(--primary)" strokeWidth="2" strokeDasharray={`${elapsed} 1`} transform="rotate(-90)" />
          <circle cx={98*Math.sin(angle)} cy={-98*Math.cos(angle)} r="4" fill="var(--primary)" stroke="#111" />
        </>}
        <ellipse className="track-a" rx="168" ry="43" stroke="#828487" />
        <ellipse className="track-b" rx="142" ry="62" stroke="#55585a" />
        <g className="static-globe">
          <circle r="78" fill={`url(#${id})`} stroke="#959799" />
          <path d={latitudes} stroke="silver" strokeWidth="1.65" strokeLinecap="round" strokeDasharray=".1 4.4" transform="rotate(-23)" />
        </g>
      </svg>
      <svg viewBox="-190 -120 380 240" fill="none" className="orbit-front">
        <g className="track-b" stroke="#83878a" strokeWidth=".8">
          <path d="M-142 0 A142 62 0 0 0 142 0" />
          <circle cx="142" r="2.5" fill="white" />
        </g>
        <g className="track-a" stroke="#cbced1" strokeWidth=".9">
          <path d="M-168 0 A168 43 0 0 0 168 0" />
          <circle cx="-120" cy="30.1" r="3.5" fill="#eee" />
        </g>
      </svg>
    </div>
  );
}
