import { useEffect, useRef, useState } from "react";

export default function Lamp() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("workbench-theme");
      if (saved) return saved === "dark";
    } catch { /* Storage may be disabled. */ }
    return matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const rest = { x: 0, y: 0 };
  const [tip, setTip] = useState(rest);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function rebound(x: number, y: number) {
    cancelAnimationFrame(frame.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTip(rest);
      return;
    }
    const start = performance.now();
    function step(now: number) {
      const t = (now - start) / 1000;
      if (t >= 1.7) { setTip(rest); return; }
      const decay = Math.exp(-3.2 * t);
      setTip({
        x: decay * (x * Math.cos(12 * t) + 18 * Math.sin(12 * t)),
        y: decay * y * Math.cos(17 * t)
      });
      frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("workbench-theme", dark ? "dark" : "light"); } catch { /* Session only. */ }
  }, [dark]);
  function release(id: number, toggle: boolean) {
    if (drag.current?.id !== id) return;
    drag.current = null;
    rebound(tip.x, tip.y || 8);
    if (toggle) setDark(value => !value);
  }
  const x = 33 + tip.x;
  const y = 76 + tip.y;
  const strand = `M33 3 Q${33 + tip.x * 0.12} ${y * 0.55} ${x} ${y}`;
  return <button type="button" className="desk-lamp" aria-label="Dark theme" aria-pressed={dark}
    title="Pull and release to switch themes"
    onClick={e => { if (e.detail === 0) { setDark(value => !value); rebound(0, 10); } }}
    onPointerDown={e => {
      if (drag.current || e.button !== 0) return;
      cancelAnimationFrame(frame.current);
      drag.current = { id: e.pointerId, x: e.clientX - tip.x, y: e.clientY - tip.y };
      e.currentTarget.setPointerCapture(e.pointerId);
      setTip({ x: tip.x, y: tip.y + 5 });
    }}
    onPointerMove={e => {
      const origin = drag.current;
      if (!origin || origin.id !== e.pointerId) return;
      setTip({ x: 44 * Math.tanh((e.clientX - origin.x) / 48),
        y: Math.max(-14, 62 * Math.tanh((e.clientY - origin.y) / 65)) });
    }}
    onPointerUp={e => release(e.pointerId, true)}
    onLostPointerCapture={e => release(e.pointerId, false)}
    onPointerCancel={e => release(e.pointerId, false)}>
    <svg viewBox="0 0 65 118" aria-hidden="true">
      <defs><linearGradient id="cord-brass"><stop stopColor="#905f49"/><stop offset=".35" stopColor="#ffe4ad"/><stop offset=".68" stopColor="#daaa74"/><stop offset="1" stopColor="#87563f"/></linearGradient></defs>
      <ellipse cx="33" cy="3" rx="9" ry="4" fill="url(#cord-brass)"/>
      <path d={strand} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
      <path d={strand} fill="none" stroke="#e0ad80" strokeWidth="2" strokeDasharray="2 4"/>
      <g transform={`translate(${x} ${y}) rotate(${-tip.x * .48})`}>
        <rect x="-6.5" y="-2" width="13" height="26" rx="6" fill="url(#cord-brass)" stroke="#634534"/>
        <path d="M-4 5h8m-8 3h8m-8 3h8" stroke="#91684c"/>
      </g>
    </svg>
  </button>;
}
