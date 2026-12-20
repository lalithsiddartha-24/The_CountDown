"use client";

import { useCanvasMotion, type MotionFrame } from "./useCanvasMotion";

type Point = { x: number; y: number; z: number };
type Link = [number, number];

// Fibonacci sampling gives the two lobes an even, reproducible arrangement.
// Sculpt the frontal and temporal contours and leave a central fissure.
function cortex(compact: boolean) {
  const nodes: Point[] = [];
  const links: Link[] = [];
  const count = compact ? 35 : 135;
  for (const side of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const x = (i + .5) / count;
      const radius = Math.sqrt(1 - x * x);
      const a = i * 2.39996;
      const z = radius * Math.cos(a);
      const y = radius * Math.sin(a);
      const fold = 1 + .08 * Math.sin(10 * y + 5 * z) * Math.cos(9 * x);
      const temple = Math.exp(-Math.pow((y - .25) * 6, 2));
      nodes.push({
        x: side * (.026 + .95 * x * fold) * (1 - .13 * temple - .12 * y),
        y: .79 * y * fold - .13 + .06 * x,
        z: .86 * z * fold,
      });
    }
    // The narrow stalk below the paired lobes continues the signal path.
    for (let i = 0; i < (compact ? 4 : 14); i++) {
      const t = i / (compact ? 4 : 14);
      nodes.push({ x: side * (.14 - t * .095), y: .5 + t * .49, z: -.24 + .1 * Math.sin(i * 2.4) });
    }
  }
  // Keep short local connections plus a few bridges between hemispheres.
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i];
    const near = nodes.map((q, j) => ({ j, d: (q.x-p.x)**2 + (q.y-p.y)**2 + (q.z-p.z)**2 }))
      .sort((a, b) => a.d - b.d);
    for (const { j } of near.slice(1, 7)) if (j > i) links.push([i, j]);
  }
  return { nodes, links };
}

function layers() {
  const nodes: Point[] = [];
  const links: Link[] = [];
  let previous: number[] = [];
  for (const [layer, count] of [3, 5, 6, 5, 3].entries()) {
    const current = [];
    for (let j = 0; j < count; j++) {
      const index = nodes.length;
      current.push(index);
      nodes.push({ x: layer * .5 - 1, y: (j - (count - 1) / 2) * .32, z: .25 * Math.sin(j * 2 + layer) });
      for (const source of previous) links.push([source, index]);
    }
    previous = current;
  }
  return { nodes, links };
}

function renderer(brain: boolean, compact = false) {
  const { nodes, links } = brain ? cortex(compact) : layers();
  const points = nodes.map(() => ({ x: 0, y: 0, z: 0 }));
  return (ctx: CanvasRenderingContext2D, frame: MotionFrame) => {
    const { width, height, time, x, y, travel } = frame;
    ctx.clearRect(0, 0, width, height);
    const phase = time * .46 + travel * .6;
    const yaw = brain ? .56 * Math.sin(phase) + x * .45 : .13 * Math.sin(phase) + x * .08;
    const pitch = brain ? .3 + y * .28 + .15 * Math.cos(phase) : .19 * Math.cos(phase) + y * .12;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const size = Math.min(width * .42, height * .47);
    for (let i = 0; i < nodes.length; i++) {
      const p = nodes[i], out = points[i];
      const z = p.z * cy - p.x * sy;
      out.z = z * cp + p.y * sp;
      const perspective = 4 / (4 - out.z);
      out.x = width / 2 + (p.x * cy + p.z * sy) * perspective * (brain ? size : width * .41);
      out.y = height / 2 + (p.y * cp - z * sp) * perspective * size;
    }

    const signal = (time * .25 + .16 + travel * .12) % 1;
    const unit = Math.min(1, height / (compact ? 68 : 110));
    ctx.lineWidth = brain ? .7 : .8;
    for (let i = 0; i < links.length; i++) {
      const [from, to] = links[i];
      const a = points[from], b = points[to];
      const depth = (a.z + b.z) / 2;
      const flow = signal * 4 - (nodes[from].x + 1) * 2;
      const pulse = brain ? (time * .64 + i * .618) % 1 : flow;
      const active = pulse >= 0 && pulse < 1 && i % (brain ? 29 : 4) === 0;
      ctx.strokeStyle = active ? "#42aeff" : "#9dc5e4";
      ctx.globalAlpha = active ? .62 : brain ? .22 + depth * .17 : .24 + depth * .22;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      if (active) {
        ctx.globalAlpha = .95;
        ctx.fillStyle = "#8ed6ff";
        ctx.beginPath();
        ctx.arc(a.x + (b.x-a.x)*pulse, a.y + (b.y-a.y)*pulse, brain ? unit * 1.65 : 1.55, 0, Math.PI*2);
        ctx.fill();
      }
    }
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const wave = Math.max(0, 1 - Math.abs((nodes[i].x + 1) / 2 - signal) * 6);
      const radius = brain ? (1.25 + .52 * p.z + wave) * unit : 2.3 + wave;
      const lit = wave > .2 || i % 13 === 0;
      ctx.fillStyle = lit ? "#409ffa" : "#d5e6f4";
      if (lit) {
        ctx.globalAlpha = .13;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = brain ? Math.min(1, .63 + p.z * .36 + wave * .24) : .9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

const drawBrain = renderer(true);
const drawSmallBrain = renderer(true, true);
function drawCortex(ctx: CanvasRenderingContext2D, frame: MotionFrame) {
  const draw = frame.height < 96 ? drawSmallBrain : drawBrain;
  draw(ctx, frame);
}
const drawLayers = renderer(false);

export function NeuralNetwork({ variant }: { variant: "brain" | "layers" }) {
  const ref = useCanvasMotion(variant === "brain" ? drawCortex : drawLayers);
  return <canvas ref={ref} aria-hidden="true" className={`neural-network neural-${variant}`} />;
}
