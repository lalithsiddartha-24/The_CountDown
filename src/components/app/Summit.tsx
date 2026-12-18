import Link from "next/link";

/** Shared mark for the dashboard, sign-in and welcome screens. */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 36 36" className="size-8" aria-hidden>
        <rect width="36" height="36" rx="10" fill="#365ff1" className="dark:fill-brand" />
        <path fill="white" className="dark:fill-primary-foreground" d="M4 25 14 9l3 5-7 11zm9 0L23 9l9 16h-6l-3-6-4 6z" />
      </svg>
      <span className="display text-[18px]">Placement Prep</span>
    </Link>
  );
}

// Stable detail at different scales, with no animation or image download.
function ridge(points: number[][], seed: number, roughness: number) {
  const line = [`M${points[0].join(" ")}`];
  function divide(x: number, y: number, u: number, v: number, noise: number) {
    if (u - x < 4) {
      line.push(`L${u} ${Math.round(v)}`);
      return;
    }
    seed = (seed * 16807) % 2147483647;
    const a = (x + u) / 2;
    const b = (y + v) / 2 + (seed / 2147483647 - 0.5) * noise;
    divide(x, y, a, b, noise * 0.68);
    divide(a, b, u, v, noise * 0.68);
  }
  points.slice(1).forEach(([x, y], i) => divide(points[i][0], points[i][1], x, y, roughness));
  return line.join("") + "V225H0Z";
}

// Group the star field by brightness to keep the SVG small.
const stars = [60, 32, 12].map((count, group) =>
  Array.from({ length: count }, (_, i) => {
    const n = i + group * 71;
    return `M${245 + n * 137 % 755} ${3 + n * n * 37 % 113}h.01`;
  }).join(""),
);

const ranges = [
  ridge([[0,184],[280,132],[330,145],[450,91],[522,125],[620,83],[668,113],[820,100],[931,59],[980,90],[1000,78]], 15, 18),
  ridge([[0,210],[345,161],[405,135],[455,144],[552,101],[601,135],[740,82],[813,109],[892,93],[937,122],[1000,87]], 45, 16),
  ridge([[0,222],[430,182],[575,148],[617,126],[642,123],[691,78],[722,69],[745,45],[772,70],[787,73],[862,129],[906,142],[1000,178]], 154, 9),
  ridge([[0,230],[370,211],[530,171],[594,175],[674,150],[715,158],[806,185],[921,139],[1000,117]], 555, 14),
  ridge([[0,239],[540,227],[683,198],[767,201],[870,165],[1000,145]], 610, 8),
];

function Forest({ x, y, size, count }: { x: number; y: number; size: number; count: number }) {
  return Array.from({ length: count }, (_, i) => {
    const height = size * (0.4 + (i * 73 % 29) / 36) * (0.45 + i / count);
    return <path key={i} transform={`translate(${x + i * 4} ${y - i * 0.86 + Math.sin(i / 6) * 3}) scale(${height / 40})`}
      d="M0 -40 -5 -22 -3 -23 -8 -12 -5 -13 -10 0H10L5 -13 8 -12 3 -23 5 -22Z" />;
  });
}

/** A single inline panorama. The left-hand fade keeps countdown text legible. */
export function Summit() {
  return (
    <div aria-hidden className="summit pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="absolute right-0 h-full w-full min-w-[680px]" viewBox="0 0 1000 220" preserveAspectRatio="none">
        <defs>
          <linearGradient id="summit-sky" x2="0" y2="1">
            <stop stopColor="var(--sky)" />
            <stop offset=".72" stopColor="var(--mist)" />
          </linearGradient>
          <linearGradient id="summit-fog" x2="0" y2="1">
            <stop stopColor="#476ace" className="dark:[stop-color:#50403a]" />
            <stop offset="1" stopColor="#94bafa" className="dark:[stop-color:#372c29]" />
          </linearGradient>
          <linearGradient id="summit-shadow" x2=".4" y2="1">
            <stop stopColor="#4b72d3" className="dark:[stop-color:#b78460]" />
            <stop offset="1" stopColor="#b2d4ff" className="dark:[stop-color:#62463a]" />
          </linearGradient>
        </defs>
        <rect className="dark:hidden" width="1000" height="220" fill="url(#summit-sky)" />
        <circle className="dark:hidden" cx="855" cy="66" r="40" fill="var(--sun)" />
        <g className="hidden dark:block">
          {stars.map((d, i) => (
            <path key={i} d={d} stroke="white" strokeLinecap="round" strokeWidth={1 + i * .42} opacity={.36 + i * .14} />
          ))}
          <path d="M585 55l51-27M410 86l25-13" stroke="white" strokeOpacity=".32" />
        </g>
        <g fill="#fff" opacity=".46" className="dark:opacity-10">
          <path d="M310 74q19-3 32-1 14-12 33-3 23-5 39 3l49 1Z M816 85l40-3q28-13 42-2 20-3 43 5Z M542 55l30-3q13-9 32 0l37 3Z"/>
        </g>
        <g>
          <path d={ranges[0]} fill="#c6dafa" className="dark:fill-[#a57056]"/>
          <path d={ranges[1]} fill="#a7c6f6" className="dark:fill-[#7b5243]"/>
          <path d={ranges[2]} fill="url(#summit-shadow)"/>
          <path d="M745 45 737 76 723 89 707 119 717 112 683 158 765 189 865 176 821 136 790 105 777 88 758 70Z" fill="url(#summit-fog)"/>
          <path d="M610 154 654 119 677 112 728 73 703 111 674 130 677 121 633 152Z M731 146 755 95 770 118 790 133 750 112Z" fill="#c0dcff" className="dark:fill-[#ba9070]" opacity=".65"/>
          <path d="M632 129 655 111 691 78 722 69 745 45 772 70 787 73 815 98 793 88 780 89 767 76 768 88 754 74 745 52 739 76 730 81 726 94 718 98 724 78 705 93 699 90 668 117 678 99Z" fill="#f6faff" className="dark:fill-[#ffe7bf]"/>
          <path d="m745 45 27 25 15 3 28 25-22-10-13 1-13-13 1 12-14-14Z" fill="#d1e2ff" className="dark:fill-[#efbc87]"/>
          <path d={ranges[3]} fill="#6188dc" className="dark:fill-[#49352e]" />
          <path d={ranges[4]} fill="#3a63bd" className="dark:fill-[#332623]" />
          <g fill="#2d53a5" className="dark:fill-[#231c19]">
            <Forest x={700} y={218} count={77} size={17} />
            <path d="M690 215 810 193 909 174 1000 148V220H660Z"/>
          </g>
          <g fill="#1d3d87" className="dark:fill-[#161413]">
            <Forest x={812} y={224} count={49} size={33} />
            <path d="M780 225Q893 211 1000 175V225Z"/>
          </g>
        </g>
        <g className="dark:hidden" stroke="currentColor" strokeLinecap="round" fill="none" strokeWidth="1.4" opacity=".6">
          <path d="M483 62q6-1 9 4 2-6 9-7 M508 48q4 0 6 3 2-5 7-5 M520 71q4-1 6 3 2-5 7-5"/>
        </g>
        <path d="M745 46V19" stroke="#334780" className="dark:stroke-neutral-300" strokeWidth="1.65"/>
        <path d="M746 19c10-5 14 5 24 1l-5 6 4 5c-10 4-16-6-23-1Z" fill="#ff7449" className="dark:fill-orange-300"/>
      </svg>
    </div>
  );
}
