import { useEffect, useRef, useState } from "react";

export default function Lamp() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("workbench-theme");
      if (saved) return saved === "dark";
    } catch { /* Storage may be disabled. */ }
    return matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [pull, setPull] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("workbench-theme", dark ? "dark" : "light"); } catch { /* Session only. */ }
  }, [dark]);
  function release() { start.current = null; setPull(0); }
  return <button type="button" className="desk-lamp" aria-label="Dark theme" aria-pressed={dark}
    title="Pull the cord to switch the light" onClick={() => setDark(v => !v)}
    onPointerDown={e => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={e => { if (start.current !== null) setPull(Math.min(24, Math.max(0, e.clientY - start.current))); }}
    onPointerUp={release} onPointerCancel={release}>
    <svg viewBox="0 0 65 105" aria-hidden="true">
      <path d="M62 13H41L25 27" stroke="currentColor" strokeWidth="5" fill="none"/>
      <path d="m18 19 17 8-7 22L4 38Z" fill="currentColor"/>
      <path d="m5 38 23 10" stroke={dark ? "#938777" : "#f6b951"} strokeWidth="4"/>
      <path d={`M49 14v${44+pull}`} stroke="currentColor" strokeWidth="1.5"/>
      <rect x="46" y={58+pull} width="6" height="13" rx="3" fill="currentColor"/>
    </svg>
  </button>;
}
