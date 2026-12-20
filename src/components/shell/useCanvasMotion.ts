"use client";

import { useEffect, useRef } from "react";

export interface MotionFrame {
  width: number;
  height: number;
  time: number;
  x: number;
  y: number;
  travel: number;
}

type Painter = (ctx: CanvasRenderingContext2D, frame: MotionFrame) => void;

// Share the same visibility, reduced-motion and pointer behavior across scenes.
// A stable painter keeps the animation running through unrelated React updates.
export function useCanvasMotion(paint: Painter) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, time = 0, last = 0, frame = 0;
    let visible = false, x = 0, y = 0, targetX = 0, targetY = 0, travel = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 1000 / 30 - 1) return;
      const dt = Math.min(.08, (now - last) / 1000);
      last = now;
      time += dt;
      const follow = 1 - Math.exp(-4 * dt);
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      travel += (scrollY / innerHeight - travel) * follow;
      paint(ctx, { width, height, time, x, y, travel });
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || !width || !height) return;
      if (still.matches) {
        time = x = y = travel = 0;
        paint(ctx, { width, height, time, x, y, travel });
      } else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const size = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      if (!width || !height) return;
      const scale = Math.min(devicePixelRatio, 1.5, 1920 / width, 1440 / height);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      sync();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still.matches) return;
      targetX = e.clientX / innerWidth * 2 - 1;
      targetY = e.clientY / innerHeight * 2 - 1;
    };
    const reset = () => { targetX = targetY = 0; };
    size.observe(canvas);
    view.observe(canvas);
    still.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("pointermove", point, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      size.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      still.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("pointermove", point);
      document.removeEventListener("pointerleave", reset);
    };
  }, [paint]);

  return ref;
}
