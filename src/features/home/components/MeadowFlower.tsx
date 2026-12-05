"use client";

import { motion } from "motion/react";

export interface MeadowFlowerData {
  id: number;
  x: number;
  y: number;
  size: number;
  rotate: number;
  color: string;
}

const PETAL_ANGLES = [0, 72, 144, 216, 288];

export function MeadowFlower({ flower }: { flower: MeadowFlowerData }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="-20 -20 40 40"
      width={flower.size}
      height={flower.size}
      initial={{ scale: 0, rotate: flower.rotate - 40, opacity: 0 }}
      animate={{ scale: 1, rotate: flower.rotate, opacity: 1 }}
      exit={{ scale: 0.6, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 14 }}
      className="absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_2px_rgb(30_60_20/25%)]"
      style={{ left: `${flower.x}%`, top: `${flower.y}%` }}
    >
      {PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="0"
          cy="-9"
          rx="5.6"
          ry="9"
          fill={flower.color}
          stroke="rgb(0 0 0 / 6%)"
          strokeWidth="0.6"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="4.6" fill="#f2b33d" />
      <circle r="4.6" fill="none" stroke="#d9912a" strokeWidth="1" />
    </motion.svg>
  );
}
