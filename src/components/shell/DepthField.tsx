"use client";

import { useCallback } from "react";
import { useCanvasMotion, type MotionFrame } from "./useCanvasMotion";

// The same folded surface is projected into the page and the compact clock.
// Keeping this independent of the gyroscope avoids a second WebGL context.
export function DepthField({ compact = false }: { compact?: boolean }) {
  const paint = useCallback((context: CanvasRenderingContext2D, { width, height, time, travel, x, y }: MotionFrame) => {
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
  }, [compact]);
  const ref = useCanvasMotion(paint);

  return <canvas ref={ref} aria-hidden="true" className={compact ? "depth-field local-field" : "depth-field"} />;
}
