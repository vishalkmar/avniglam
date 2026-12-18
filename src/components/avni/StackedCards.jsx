"use client";

import { useEffect, useRef } from "react";

const GAP = 24;

/**
 * Cards that stick while the next one slides over them. A card taller than the window is held by its
 * BOTTOM edge, so its price and buttons have always been on screen before the next card covers it.
 */
export function StackedCards({ children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const items = [...ref.current.children];
    const ro = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const i = items.indexOf(target);
        target.style.top = `min(calc(var(--header-h) + ${16 + i * 14}px), calc(100dvh - ${target.offsetHeight + GAP}px))`;
      }
    });
    items.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);
  return (
    <ul ref={ref} className={className}>
      {children}
    </ul>
  );
}
