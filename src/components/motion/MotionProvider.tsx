"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { CursorTail } from "@/components/motion/CursorTail";
import { PixelCurtainTransition } from "@/components/motion/PixelCurtainTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

interface MotionProviderProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <PixelCurtainTransition />
      {children}
      <CursorTail />
    </MotionConfig>
  );
}
