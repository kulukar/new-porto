"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

export interface LightboxImage {
  src: string;
  alt: string;
  title?: string;
  width: number;
  height: number;
}

interface ZoomableImageProps {
  images: readonly LightboxImage[];
  index?: number;
  sizes: string;
  className?: string;
}

const UI_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DRAG_THRESHOLD = 5;
const SWIPE_THRESHOLD = 50;
const ZOOMED_SIZES = "(max-width: 900px) 1800px, 200vw";

const iconButtonClass =
  "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/8 text-surface-0 transition-colors duration-150 hover:border-white/35 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0 disabled:cursor-default disabled:opacity-40";

function subscribeNoop() {
  return () => {};
}

function useIsClient() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

function ExpandIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9.5 2.5H13.5V6.5M6.5 13.5H2.5V9.5M13.5 2.5L9 7M2.5 13.5L7 9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ZoomIcon({ zoomed }: { zoomed: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="5.25" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 12L15.5 15.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={zoomed ? "M5.75 8H10.25" : "M5.75 8H10.25M8 5.75V10.25"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function trapFocus(event: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return;
  const items = root.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );
  if (items.length === 0) return;

  const first = items[0];
  const last = items[items.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function ZoomableImage({
  images,
  index = 0,
  sizes,
  className,
}: ZoomableImageProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const image = images[index];

  const handleClose = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${image.title ?? image.alt} full screen`}
        className="group relative block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          className={className}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-950/80 text-surface-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100 sm:right-4 sm:bottom-4"
        >
          <ExpandIcon />
        </span>
      </button>

      <Lightbox
        open={open}
        images={images}
        startIndex={index}
        previewSizes={sizes}
        onClose={handleClose}
      />
    </>
  );
}

interface LightboxProps {
  open: boolean;
  images: readonly LightboxImage[];
  startIndex: number;
  previewSizes: string;
  onClose: () => void;
}

function SharpLayer({ image }: { image: LightboxImage }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <Image
      src={image.src}
      alt=""
      aria-hidden="true"
      width={image.width}
      height={image.height}
      sizes={ZOOMED_SIZES}
      draggable={false}
      onLoad={() => setLoaded(true)}
      className={cn(
        "pointer-events-none absolute inset-0 block h-full w-full max-w-none select-none transition-opacity duration-300 ease-out",
        loaded ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

function Lightbox({
  open,
  images,
  startIndex,
  previewSizes,
  onClose,
}: LightboxProps) {
  const isClient = useIsClient();
  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <LightboxDialog
          key="lightbox"
          images={images}
          startIndex={startIndex}
          previewSizes={previewSizes}
          onClose={onClose}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function LightboxDialog({
  images,
  startIndex,
  previewSizes,
  onClose,
}: Omit<LightboxProps, "open">) {
  const [index, setIndex] = useState(startIndex);
  const [zoomed, setZoomed] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const zoomOrigin = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const image = images[index];
  const hasMany = images.length > 1;
  const ratio = image.width / image.height;

  const go = useCallback(
    (step: number) => {
      setIndex((current) => (current + step + images.length) % images.length);
      setZoomed(false);
    },
    [images.length],
  );

  useEffect(() => {
    closeRef.current?.focus();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    pauseSmoothScroll();
    return () => {
      root.style.overflow = previous;
      resumeSmoothScroll();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        trapFocus(event, dialogRef.current);
      } else if (hasMany && !zoomed && event.key === "ArrowRight") {
        go(1);
      } else if (hasMany && !zoomed && event.key === "ArrowLeft") {
        go(-1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [go, hasMany, onClose, zoomed]);

  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const origin = zoomOrigin.current ?? { x: 0.5, y: 0.5 };
    if (zoomed) {
      container.scrollLeft =
        origin.x * container.scrollWidth - container.clientWidth / 2;
      container.scrollTop =
        origin.y * container.scrollHeight - container.clientHeight / 2;
    } else {
      container.scrollLeft = 0;
      container.scrollTop = 0;
    }
    zoomOrigin.current = null;
  }, [zoomed, index]);

  function handleImageClick(event: ReactMouseEvent<HTMLImageElement>) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (drag.current?.moved) return;
    if (!zoomed) {
      const rect = event.currentTarget.getBoundingClientRect();
      zoomOrigin.current = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      };
    }
    setZoomed((value) => !value);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" && !zoomed && hasMany) {
      swipe.current = { x: event.clientX, y: event.clientY };
    }
    const container = scrollRef.current;
    if (!zoomed || !container || event.pointerType !== "mouse") return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      left: container.scrollLeft,
      top: container.scrollTop,
      moved: false,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const container = scrollRef.current;
    const state = drag.current;
    if (!container || !state || event.buttons !== 1) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    state.moved = true;
    container.scrollLeft = state.left - dx;
    container.scrollTop = state.top - dy;
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    swipe.current = null;
    if (start) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped.current = true;
        window.setTimeout(() => {
          swiped.current = false;
        }, 350);
        go(dx < 0 ? 1 : -1);
      }
    }
    window.setTimeout(() => {
      drag.current = null;
    }, 0);
  }

  function handlePointerLeave() {
    swipe.current = null;
    window.setTimeout(() => {
      drag.current = null;
    }, 0);
  }

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={image.title ?? image.alt}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: UI_EASE }}
      className="fixed inset-0 z-[60] flex flex-col bg-charcoal-950/95 text-surface-0"
    >
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium sm:text-base">
            {image.title ?? image.alt}
          </p>
          <p className="mt-0.5 text-xs text-white/55">
            <span className="[@media(hover:none)]:hidden">
              {zoomed
                ? "Drag to look around, click to zoom out"
                : "Click the image to zoom, Esc to close"}
            </span>
            <span className="hidden [@media(hover:none)]:inline">
              {zoomed
                ? "Drag to look around, tap to zoom out"
                : hasMany
                  ? "Tap to zoom, swipe for the next screen"
                  : "Tap the image to zoom"}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((value) => !value)}
            aria-pressed={zoomed}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            className={iconButtonClass}
          >
            <ZoomIcon zoomed={zoomed} />
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={iconButtonClass}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        tabIndex={0}
        data-lenis-prevent
        role="group"
        aria-label="Image viewer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className={cn(
          "min-h-0 flex-1 overscroll-contain focus-visible:outline-none",
          zoomed ? "overflow-auto" : "touch-pan-y overflow-hidden",
        )}
      >
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget && !zoomed) onClose();
          }}
          className={cn(
            "p-4 sm:p-6",
            zoomed ? "w-max" : "flex h-full w-full items-center justify-center",
          )}
        >
          <motion.div
            key={image.src}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: UI_EASE }}
            className="relative"
            style={{
              width: zoomed
                ? "max(1800px, 200vw)"
                : `min(calc(100vw - 3rem), calc((100svh - ${hasMany ? 11.5 : 7.5}rem) * ${ratio}))`,
            }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes={previewSizes}
              draggable={false}
              onClick={handleImageClick}
              className={cn(
                "block h-auto w-full max-w-none select-none",
                zoomed
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-zoom-in",
              )}
            />
            {zoomed && <SharpLayer image={image} />}
          </motion.div>
        </div>
      </div>

      {hasMany && (
        <div className="flex items-center justify-center gap-3 border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous screen"
            className={iconButtonClass}
          >
            <span aria-hidden="true">←</span>
          </button>
          <span className="min-w-16 text-center text-sm text-white/70 tabular-nums">
            {index + 1} / {images.length}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next screen"
            className={iconButtonClass}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </motion.div>
  );
}
