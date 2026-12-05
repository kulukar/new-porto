"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type { SakugaToastElement } from "@/types/sakuga-vfx";

export interface SakugaToastHandle {
  show: (message?: string) => void;
  hide: () => void;
}

interface SakugaToastProps {
  message?: string;
  duration?: number;
  className?: string;
}

export const SakugaToast = forwardRef<SakugaToastHandle, SakugaToastProps>(
  function SakugaToast({ message, duration = 2.6, className }, ref) {
    const innerRef = useRef<SakugaToastElement | null>(null);

    useImperativeHandle(ref, () => ({
      show(nextMessage?: string) {
        innerRef.current?.show(nextMessage);
      },
      hide() {
        innerRef.current?.hide();
      },
    }));

    return (
      <sakuga-toast
        ref={innerRef}
        message={message}
        duration={duration}
        className={className}
      />
    );
  },
);
