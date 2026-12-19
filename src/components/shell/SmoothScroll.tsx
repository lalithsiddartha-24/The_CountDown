"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

export function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion:no-preference) and (pointer:fine)");
    let instance: Lenis | undefined;
    let disposed = false;
    async function setup() {
      if (!motion.matches) {
        instance?.destroy();
        instance = undefined;
        return;
      }
      const { default: Lenis } = await import("lenis");
      if (disposed || !motion.matches || instance) return;
      instance = new Lenis({
        autoRaf: true,
        anchors: true,
        lerp: .135,
        allowNestedScroll: true,
        prevent: (node) => !!node.closest("textarea,select,[role=dialog],[role=menu],pre"),
      });
    }
    void setup();
    motion.addEventListener("change", setup);
    return () => {
      disposed = true;
      motion.removeEventListener("change", setup);
      instance?.destroy();
    };
  }, [path]);
  return null;
}
