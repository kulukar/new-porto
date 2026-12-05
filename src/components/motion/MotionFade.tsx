"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface MotionFadeProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  inView?: boolean;
}

export function MotionFade({
  children,
  className,
  delay = 0,
  y = 14,
  inView = false,
}: MotionFadeProps) {
  if (inView) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
