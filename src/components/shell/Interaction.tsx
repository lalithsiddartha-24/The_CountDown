"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Measure the two active links only on navigation. Animate from the previous
// location without holding up route rendering or moving the links themselves.
export function RouteIndicator({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef<DOMRect | null>(null);
  useLayoutEffect(() => {
    const marker = ref.current!;
    const nav = marker.parentElement!;
    const link = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!link) return;
    const position = () => {
      const box = link.getBoundingClientRect();
      const base = nav.getBoundingClientRect();
      marker.style.left = (box.left - base.left + (mobile ? (box.width - 24) / 2 : 0)) + "px";
      marker.style.top = (mobile ? 0 : box.top - base.top + (box.height - 18) / 2) + "px";
      previous.current = box;
    };
    const prev = previous.current;
    position();
    const next = link.getBoundingClientRect();
    if (prev?.width && next.width && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const shift = mobile ? `translateX(${prev.left - next.left}px)` : `translateY(${prev.top - next.top}px)`;
      marker.animate([{ transform: shift }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    }
    const observer = new ResizeObserver(position);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [path, mobile]);
  return <span aria-hidden="true" ref={ref} className={mobile ? "route-marker mobile-marker" : "route-marker"} />;
}

// Delegate to avoid attaching a listener to every card or using React state
// for pointer updates. Only summary surfaces opt in.
export function SpatialFeedback() {
  useEffect(() => {
    const media = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let current: HTMLElement | null = null;
    const reset = () => {
      current?.classList.remove("tracking");
      current = null;
    };
    function move(e: PointerEvent) {
      if (!media.matches || e.pointerType !== "mouse") return;
      const node = (e.target as Element).closest<HTMLElement>(".spatial, .course-tile");
      if (node !== current) reset();
      if (!node) return;
      current = node;
      const rect = node.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      node.style.setProperty("--pitch", (.85 - 1.7 * y) + "deg");
      node.style.setProperty("--yaw", (1.4 * x - .7) + "deg");
      node.style.setProperty("--highlight", x * 100 + "%");
      node.classList.add("tracking");
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    media.addEventListener("change", reset);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
      reset();
    };
  }, []);
  return null;
}
