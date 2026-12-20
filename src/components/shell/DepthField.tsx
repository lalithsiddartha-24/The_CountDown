"use client";

import { useEffect, useRef } from "react";

// The same folded surface is projected into the page and the compact clock.
// Keeping this independent of the gyroscope avoids a second WebGL context.
export function DepthField({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, time = 0, last = 0, frame = 0;
    let visible = false, x = 0, y = 0, targetX = 0, targetY = 0, travel = 0;

    function paint(context: CanvasRenderingContext2D) {
      context.clearRect(0, 0, width, height);
      const rows = width < 600 ? 26 : 46;
      const steps = Math.min(180, Math.ceil(width / 9));
      const phase = time * .19 + travel * 1.6;
      const bend = Math.sin(phase * .72) * .48;
      const amplitude = Math.min(height * .24, width * .22);
      const horizon = compact ? .57 : .69;
      const line = context.createLinearGradient(0, 0, width, 0);
      line.addColorStop(0, "#819aba");
      line.addColorStop(.28, "#547197");
      line.addColorStop(.57, "#c3d7eb");
      line.addColorStop(.81, "#599bc8");
      line.addColorStop(1, "#bfd3e6");
      context.strokeStyle = line;
      context.lineWidth = compact ? .7 : .85;

      // Each row follows a helix around a flowing spine. Perspective widens
      // the pleats on the near side and compresses them as they turn away.
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        const angle = v * 2.65 + phase;
        const strength = .17 + .65 * Math.sin(v * Math.PI);
        context.globalAlpha = strength * (row % 7 === 0 ? .72 : .41);
        context.beginPath();
        for (let i = 0; i <= steps; i++) {
          const u = i / steps * 1.54 - .77;
          const twist = u * 7.2 + angle;
          const z = Math.cos(twist) * .54 + v * .44;
          const perspective = 3.6 / (3.6 - z);
          const spine = .55 * Math.sin(u * 6.7 + bend + .3)
            + .33 * Math.sin(u * 11 - phase * .8) - u * .87;
          const lift = spine + .52 * Math.sin(twist) + .17 * Math.cos(u * 5 + phase);
          const px = width * (.5 + (u + x * z * .035) * perspective);
          const py = height * horizon + amplitude * (lift + y * z * .2) * perspective;
          context.lineTo(px, py);
          if ((i + row * 13) % 19 === 0) {
            const radius = perspective * (row % 5 ? 1.25 : 2.4);
            context.fillStyle = row % 5 ? "#e4ecff" : "#50baff";
            context.fillRect(px - radius / 2, py - radius / 2, radius, radius);
          }
        }
        context.stroke();
      }
      context.globalAlpha = 1;
    }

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
      paint(ctx);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden || !width || !height) return;
      if (still.matches) {
        time = x = y = travel = 0;
        paint(ctx);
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
  }, [compact]);

  return <canvas ref={ref} aria-hidden="true" className={compact ? "depth-field local-field" : "depth-field"} />;
}
