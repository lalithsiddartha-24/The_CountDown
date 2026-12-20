"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

// Staggered rows suggest depth. The static wires share a single SVG path.
const layers = [3, 5, 7, 5, 3].map((count, column) =>
  Array.from({ length: count }, (_, row) => {
    const offset = row - (count - 1) / 2;
    return { x: 20 + column * 80 - offset * 3, y: 50 + offset * 13 };
  })
);
const wires = layers.slice(1).map((layer, col) =>
  layers[col].map((a) => layer.map((b) => `M${a.x} ${a.y}L${b.x} ${b.y}`).join("")).join("")
).join("");
const paths = [[0, 1, 4, 0, 1], [2, 4, 1, 3, 0], [1, 0, 6, 2, 2]].map((route) =>
  route.map((row, col) => {
    const p = layers[col][row];
    return `${col ? "L" : "M"}${p.x} ${p.y}`;
  }).join("")
);

export function LearnNetwork() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="learn-network" data-running={visible && !paused}>
      <svg viewBox="0 0 360 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={id} cx=".3" cy=".25" r=".8">
            <stop stopColor="white" />
            <stop offset=".42" stopColor="#b3dfff" />
            <stop offset="1" stopColor="#216295" />
          </radialGradient>
        </defs>
        <path d={wires} stroke="#83aed3" strokeOpacity=".27" strokeWidth=".85" />
        {paths.map((d, i) => (
          <path key={d} d={d} className="signal" pathLength="100" stroke="#42adff"
            strokeWidth="2" strokeLinecap="round" strokeDasharray="9 110" style={{ animationDelay: `-${i * 1.5}s` }} />
        ))}
        {layers.map((layer, i) => (
          <g key={i} fill={`url(#${id})`}>
            {layer.map(({ x, y }) => <circle key={y} cx={x} cy={y} r="4" stroke="#1981d2" strokeOpacity=".32" />)}
            <circle className="activation" cx={layer[Math.floor(layer.length / 2)].x} cy="50" r="8"
              fill="#38abff" style={{ animationDelay: `${i * .85}s` }} />
          </g>
        ))}
      </svg>
      <button type="button" onClick={() => setPaused(!paused)}
        aria-label={paused ? "Play neural network animation" : "Pause neural network animation"}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
