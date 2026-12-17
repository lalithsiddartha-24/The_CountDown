/** Quiet top ambient wash. Pure CSS, distraction-free. */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-[520px]"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgb(255 255 255 / 0.045) 0%, rgb(255 255 255 / 0.01) 45%, transparent 100%)",
        }}
      />
    </div>
  );
}
