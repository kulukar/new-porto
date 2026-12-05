"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import type {
  PlaygroundContent,
  PlaygroundExperiment,
} from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface PlaygroundSectionProps {
  content: PlaygroundContent;
}

interface PanDragState {
  startX: number;
  startY: number;
  originPanX: number;
  originPanY: number;
}

const UI_EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

const ASPECT_CLASS: Record<PlaygroundExperiment["aspect"], string> = {
  "16/10": "aspect-[16/10]",
  "4/3": "aspect-[4/3]",
};

export function PlaygroundSection({ content }: PlaygroundSectionProps) {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [previewItem, setPreviewItem] = useState<PlaygroundExperiment | null>(
    null,
  );
  const [modalSlideIndex, setModalSlideIndex] = useState(0);

  const panDragRef = useRef<PanDragState | null>(null);

  useEffect(() => {
    if (!previewItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewItem]);

  function openPreview(experiment: PlaygroundExperiment) {
    setPreviewItem(experiment);
    setModalSlideIndex(0);
  }

  function handleCanvasPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-canvas-ui]")) return;
    if (target.closest("[data-experiment-trigger]")) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    panDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
    setIsPanning(true);
  }

  function handleCanvasPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = panDragRef.current;
    if (!drag) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    setPan({
      x: Math.max(-720, Math.min(480, drag.originPanX + dx)),
      y: Math.max(-200, Math.min(200, drag.originPanY + dy)),
    });
  }

  function handleCanvasPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!panDragRef.current) return;
    panDragRef.current = null;
    setIsPanning(false);

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {}
  }

  function handleResetView() {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }

  const previewIndex = previewItem
    ? content.experiments.findIndex((item) => item.id === previewItem.id)
    : -1;

  function stepPreview(delta: number) {
    if (previewIndex < 0) return;
    const nextIndex =
      (previewIndex + delta + content.experiments.length) %
      content.experiments.length;
    const next = content.experiments[nextIndex];
    if (next) {
      openPreview(next);
    }
  }

  const activeModalImage =
    previewItem?.images[modalSlideIndex] ?? previewItem?.images[0];

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="relative isolate overflow-x-clip bg-charcoal-950 text-surface-0"
    >
      <div
        aria-hidden="true"
        className="figma-dot-grid figma-dot-mask pointer-events-none absolute inset-0"
      />

      <Container className="relative z-20 pt-14 sm:pt-18 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2
              id="playground-heading"
              className="font-title text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[0.95] tracking-[0.01em] text-surface-0"
            >
              {content.heading}
            </h2>
            <p className="mt-3 max-w-[54ch] text-base leading-6 text-white/85">
              {content.description}
            </p>
          </div>

          <div
            data-canvas-ui
            className="hidden items-center gap-1 rounded-xl border border-charcoal-800 bg-charcoal-900 p-1 md:inline-flex"
          >
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))
              }
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-sm font-medium text-surface-0/75 transition-colors hover:bg-charcoal-800 hover:text-surface-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
            >
              −
            </button>
            <span className="min-w-11 text-center text-xs font-medium text-surface-0 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(1.3, +(z + 0.15).toFixed(2)))
              }
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-sm font-medium text-surface-0/75 transition-colors hover:bg-charcoal-800 hover:text-surface-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
            >
              +
            </button>

            <span aria-hidden="true" className="mx-1 h-4 w-px bg-charcoal-800" />

            <button
              type="button"
              onClick={handleResetView}
              className="cursor-pointer rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-surface-0/75 transition-colors hover:bg-charcoal-800 hover:text-surface-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600"
            >
              Reset
            </button>
          </div>
        </div>
      </Container>

      <Container className="relative z-10 mt-8 pb-16 md:hidden">
        <div className="flex flex-col gap-5">
          {content.experiments.map((experiment) => (
            <button
              key={experiment.id}
              type="button"
              onClick={() => openPreview(experiment)}
              aria-label={`Inspect ${experiment.title}`}
              className={cn(
                "group relative w-full cursor-pointer overflow-hidden rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600",
                ASPECT_CLASS[experiment.aspect],
              )}
            >
              {experiment.images[0] && (
                <Image
                  src={experiment.images[0]}
                  alt={experiment.imageAlt}
                  fill
                  sizes="94vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              )}
            </button>
          ))}
        </div>
      </Container>

      <div
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        className={cn(
          "relative z-10 mt-6 hidden h-[490px] w-full select-none md:block lg:h-[520px]",
          isPanning ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <Container className="relative h-full">
          <motion.div
            animate={{ x: pan.x, y: pan.y, scale: zoom }}
            transition={
              isPanning ? { duration: 0 } : { duration: 0.2, ease: UI_EASE }
            }
            style={{ transformOrigin: "0 0" }}
            className="relative h-full w-full"
          >
            {content.experiments.map((experiment) => (
              <motion.button
                key={experiment.id}
                type="button"
                data-experiment-trigger
                aria-label={`Inspect ${experiment.title}`}
                onClick={() => openPreview(experiment)}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.16, ease: UI_EASE }}
                style={{
                  left: `${experiment.initialX}px`,
                  top: `${experiment.initialY}px`,
                  width: `${experiment.width}px`,
                }}
                className={cn(
                  "group absolute block cursor-pointer overflow-hidden rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600",
                  ASPECT_CLASS[experiment.aspect],
                )}
              >
                {experiment.images[0] && (
                  <Image
                    src={experiment.images[0]}
                    alt={experiment.imageAlt}
                    fill
                    draggable={false}
                    sizes={`${experiment.width}px`}
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                )}
              </motion.button>
            ))}

            <motion.div
              aria-hidden="true"
              animate={{
                x: [340, 620, 740, 960, 480, 340],
                y: [92, 128, 250, 110, 290, 92],
              }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute top-0 left-0 z-30 flex items-start gap-1"
            >
              <svg
                width="16"
                height="18"
                viewBox="0 0 16 18"
                fill="none"
                className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
              >
                <path
                  d="M1.5 1.5L14 7.5L7.8 9.4L5.6 15.5L1.5 1.5Z"
                  fill="#1425E7"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="mt-3 rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-surface-0 shadow-[0_6px_16px_rgba(20,37,231,0.45)]">
                S4Z - Product Designer
              </span>
            </motion.div>
          </motion.div>
        </Container>
      </div>

      <div aria-hidden="true" className="hidden h-8 md:block lg:h-12" />

      <AnimatePresence>
        {previewItem && (
          <motion.div
            key="playground-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="playground-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
          >
            <motion.div
              key="playground-modal-card"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.2, ease: UI_EASE }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-3xl rounded-2xl border border-charcoal-800 bg-charcoal-900 p-5 text-surface-0 shadow-[0_24px_60px_rgb(0_0_0/65%)] sm:p-7"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={previewItem.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: UI_EASE }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3
                      id="playground-modal-title"
                      className="text-xl font-semibold tracking-[-0.015em] text-surface-0 sm:text-2xl"
                    >
                      {previewItem.title}
                    </h3>

                    <button
                      type="button"
                      onClick={() => setPreviewItem(null)}
                      aria-label="Close preview"
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-charcoal-800 bg-charcoal-950 text-sm font-medium text-surface-0 transition-colors duration-150 hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="relative mt-5">
                    <div
                      className={cn(
                        "relative w-full overflow-hidden rounded-[12px] border border-charcoal-800 bg-charcoal-950",
                        ASPECT_CLASS[previewItem.aspect],
                      )}
                    >
                      {activeModalImage && (
                        <Image
                          src={activeModalImage}
                          alt={`${previewItem.imageAlt} (${modalSlideIndex + 1} of ${previewItem.images.length})`}
                          fill
                          sizes="(max-width: 768px) 100vw, 720px"
                          className="object-cover object-center"
                        />
                      )}
                    </div>

                    {previewItem.images.length > 1 && (
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {previewItem.images.map((imgSrc, idx) => (
                            <button
                              key={imgSrc}
                              type="button"
                              onClick={() => setModalSlideIndex(idx)}
                              className={cn(
                                "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors tabular-nums",
                                idx === modalSlideIndex
                                  ? "border-brand-600 bg-brand-600 text-surface-0"
                                  : "border-charcoal-800 bg-charcoal-950 text-surface-0/70 hover:text-surface-0",
                              )}
                            >
                              {String(idx + 1).padStart(2, "0")}
                            </button>
                          ))}
                        </div>

                        <span className="text-xs text-surface-0/55 tabular-nums">
                          Screen {modalSlideIndex + 1} / {previewItem.images.length}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-[1.6] text-surface-0/85 sm:text-base">
                    {previewItem.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-charcoal-800 pt-4">
                <button
                  type="button"
                  onClick={() => stepPreview(-1)}
                  className="cursor-pointer rounded-[8px] border border-charcoal-800 bg-charcoal-950 px-3 py-1.5 text-xs font-medium text-surface-0 transition-colors hover:border-surface-0/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                >
                  ← Prev project
                </button>
                <button
                  type="button"
                  onClick={() => stepPreview(1)}
                  className="cursor-pointer rounded-[8px] border border-charcoal-800 bg-charcoal-950 px-3 py-1.5 text-xs font-medium text-surface-0 transition-colors hover:border-surface-0/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                >
                  Next project →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
