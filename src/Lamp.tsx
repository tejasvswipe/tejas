import { useEffect, useRef, useState } from "react";

export default function Lamp() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("workbench-theme");
      if (saved) return saved === "dark";
    } catch { /* Storage may be disabled. */ }
    return matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const cord = useRef<SVGGElement>(null);
  function swing() {
    if (!cord.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cord.current.getAnimations().forEach(animation => animation.cancel());
    cord.current.animate(
      [0, 14, -10, 6, -3, 0].map(angle => ({ transform: `rotate(${angle}deg)` })),
      { duration: 1050, easing: "ease-in-out" }
    );
  }
  const [pull, setPull] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("workbench-theme", dark ? "dark" : "light"); } catch { /* Session only. */ }
  }, [dark]);
  function release() { start.current = null; setPull(0); }
  return <button type="button" className="desk-lamp" aria-label="Dark theme" aria-pressed={dark}
    title="Pull the cord to switch the light" onClick={() => { setDark(v => !v); swing(); }}
    onPointerEnter={e => { if (e.pointerType === "mouse") swing(); }}
    onPointerDown={e => { swing(); start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={e => { if (start.current !== null) setPull(Math.min(24, Math.max(0, e.clientY - start.current))); }}
    onPointerUp={release} onPointerCancel={release}>
    <svg viewBox="0 0 65 118" aria-hidden="true">
      <circle cx="33" cy="3" r="4" fill="currentColor"/>
      <g ref={cord} style={{ transformOrigin: "33px 3px" }}>
        <path d={`M33 3v${68+pull}`} stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
        <rect x="27" y={70+pull} width="12" height="20" rx="5" fill="currentColor"/>
        <path d={`M30 ${76+pull}h6m-6 4h6`} stroke={dark ? "#572649" : "#ffb6a6"} strokeWidth="2"/>
      </g>
    </svg>
  </button>;
}
