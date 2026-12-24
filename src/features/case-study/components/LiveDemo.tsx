"use client";

import {
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { CaseStudyDemo } from "@/domain/portfolio";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

const BUTTON =
  "nav-wood nav-wood-button inline-flex min-h-12 cursor-pointer items-center justify-center px-5 pb-1 text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream-50";

/** Where Tailwind's lg starts. */
const WIDE = "(min-width: 1024px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useIsWide() {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

function FullScreenDemo({
  demo: { src, title },
  onClose,
}: {
  demo: CaseStudyDemo;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const root = document.documentElement;
    const previous = root.style.overflow;
    dialog?.showModal();
    root.style.overflow = "hidden";
    pauseSmoothScroll();
    return () => {
      dialog?.close();
      root.style.overflow = previous;
      resumeSmoothScroll();
    };
  }, []);

  /** Keys pressed inside the frame never reach this page on their own. */
  function handleLoad(event: SyntheticEvent<HTMLIFrameElement>) {
    const frame = event.currentTarget.contentWindow;
    frame?.addEventListener(
      "keydown",
      ({ key }) => {
        const hasOpenPopup = frame.document.querySelector(".pop, dialog[open]");
        if (key === "Escape" && !hasOpenPopup) onClose();
      },
      { capture: true },
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal-950 text-cream-50 open:flex open:flex-col"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <p className="font-hand text-2xl leading-none">{title}</p>
        <button type="button" onClick={onClose} className={BUTTON}>
          Close
        </button>
      </div>
      <iframe
        src={src}
        title={title}
        onLoad={handleLoad}
        className="min-h-0 w-full flex-1 bg-white"
      />
    </dialog>
  );
}

/**
 * The redesign as a working page. Wide screens get it in place. Smaller ones
 * open it full screen, so scrolling the page never gets stuck inside it.
 */
export function LiveDemo({ demo }: { demo: CaseStudyDemo }) {
  const [isOpen, setIsOpen] = useState(false);
  const isWide = useIsWide();
  const { src, title, heading, body, poster } = demo;
  const open = () => setIsOpen(true);

  return (
    <section aria-labelledby="demo" className="mb-24 md:mb-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-[60ch]">
          <h2
            id="demo"
            className="scroll-mt-6 font-hand text-[clamp(2.125rem,3.6vw,3.25rem)] leading-none text-balance"
          >
            {heading}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-pretty">{body}</p>
        </div>
        <button type="button" onClick={open} className={`${BUTTON} max-lg:hidden`}>
          Full screen
        </button>
      </div>

      {/* Drawn a little smaller than life, so the emergency stop is in view. */}
      <div className="work-shot-window mt-8 h-[clamp(480px,100svh-285px,860px)] overflow-clip rounded-lg bg-white max-lg:hidden">
        {isWide && (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            className="h-[114%] w-[114%] origin-top-left scale-[calc(1/1.14)]"
          />
        )}
      </div>

      <button
        type="button"
        onClick={open}
        className="relative mt-7 block w-full cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50 lg:hidden"
      >
        <VariantImage
          set={poster.image}
          alt={poster.alt}
          width={poster.width}
          height={poster.height}
          sizes="92vw"
          className="work-shot-window h-auto w-full rounded-md"
        />
        <span className="nav-wood nav-wood-button absolute inset-x-0 bottom-5 mx-auto flex min-h-14 w-fit items-center px-7 pb-1 text-2xl">
          Open the demo
        </span>
      </button>

      {isOpen && <FullScreenDemo demo={demo} onClose={() => setIsOpen(false)} />}
    </section>
  );
}
