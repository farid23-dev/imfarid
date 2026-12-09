import { useEffect, useRef } from "react";
import "../styles/cursor.css";

/**
 * Lightweight custom cursor (no framer-motion) — desktop pointer only.
 */
export default function CustomCursor() {
  const rootRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: 0, y: 0, visible: false, hovering: false, clicking: false });
  const raf = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || "ontouchstart" in window) return undefined;

    const apply = () => {
      const el = rootRef.current;
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!el || !dot || !ring) return;

      const { x, y, visible, hovering, clicking } = pos.current;
      el.style.opacity = visible ? "1" : "0";
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.classList.toggle("hover", hovering);
      el.classList.toggle("click", clicking);
      dot.style.transform = `scale(${clicking ? 0.5 : hovering ? 0.8 : 1})`;
      ring.style.transform = `scale(${clicking ? 0.7 : hovering ? 1.8 : 1})`;
    };

    const schedule = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(apply);
    };

    const move = (e) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      if (!pos.current.visible) pos.current.visible = true;
      schedule();
    };

    const down = () => {
      pos.current.clicking = true;
      schedule();
    };
    const up = () => {
      pos.current.clicking = false;
      schedule();
    };

    const over = (e) => {
      if (e.target.closest("a, button, [role='button']")) {
        pos.current.hovering = true;
        schedule();
      }
    };
    const out = (e) => {
      if (e.target.closest("a, button, [role='button']")) {
        pos.current.hovering = false;
        schedule();
      }
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.addEventListener("mouseover", over);
    document.addEventListener("mouseout", out);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      document.removeEventListener("mouseover", over);
      document.removeEventListener("mouseout", out);
    };
  }, []);

  if (typeof window !== "undefined" && "ontouchstart" in window) return null;

  return (
    <div ref={rootRef} className="cursor" aria-hidden="true">
      <div ref={dotRef} className="cursor__dot" />
      <div ref={ringRef} className="cursor__ring" />
    </div>
  );
}
