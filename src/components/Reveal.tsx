"use client";

import type { ReactNode } from "react";

/**
 * Wraps content in an entrance animation. Compatible with the platform's
 * minimal-motion design (small fade + translate, no infinite motion).
 */
export function Reveal({
  children,
  delay = 0,
  type = "up",
}: {
  children: ReactNode;
  delay?: number;
  type?: "up" | "down" | "fade" | "scale" | "right";
}) {
  const map = {
    up: "animate-fade-up",
    down: "animate-fade-down",
    fade: "animate-fade-in",
    scale: "animate-scale-in",
    right: "animate-slide-right",
  };
  return (
    <div className={map[type]} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/**
 * Groups direct children into a staggered entrance sequence.
 */
export function Stagger({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`stagger ${className}`}>{children}</div>;
}
