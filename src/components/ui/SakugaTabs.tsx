"use client";

import { useEffect, useRef } from "react";
import type { SakugaTabsElement } from "@/types/sakuga-vfx";

export interface SakugaTabOption {
  value: string;
  label: string;
}

interface SakugaTabsProps {
  label: string;
  options: readonly SakugaTabOption[];
  selectedIndex?: number;
  className?: string;
  onChange?: (detail: { index: number; value: string; label: string }) => void;
}

export function SakugaTabs({
  label,
  options,
  selectedIndex = 0,
  className,
  onChange,
}: SakugaTabsProps) {
  const ref = useRef<SakugaTabsElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return;

    const handleChange = (event: Event) => {
      const customEvent = event as CustomEvent<{
        index: number;
        value: string;
        label: string;
      }>;
      if (customEvent.detail) {
        onChange(customEvent.detail);
      }
    };

    el.addEventListener("change", handleChange);
    return () => el.removeEventListener("change", handleChange);
  }, [onChange]);

  useEffect(() => {
    const el = ref.current;
    if (el && typeof el.selected === "number" && el.selected !== selectedIndex) {
      el.selected = selectedIndex;
    }
  }, [selectedIndex]);

  return (
    <sakuga-tabs
      ref={ref}
      label={label}
      selected={selectedIndex}
      className={className}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </sakuga-tabs>
  );
}
