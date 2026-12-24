"use client";

import {
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { RedesignDemo } from "@/domain/portfolio";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

/** Anything inside a demo that Escape should close before the demo itself. */
const OPEN_POPUP =
  ".pop, dialog[open], #inbox:not([hidden]), #menu:not([hidden])";

function DemoDialog({
  demo: { src, phoneSrc = src, title },
  onClose,
}: {
  demo: RedesignDemo;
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
        if (key === "Escape" && !frame.document.querySelector(OPEN_POPUP)) onClose();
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
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-[#141817] text-white open:flex open:flex-col"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <p className="font-hand text-2xl leading-none">{title}</p>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 cursor-pointer px-3 text-base font-semibold underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-white"
        >
          Close
        </button>
      </div>
      <iframe
        src={window.matchMedia("(max-width: 639px)").matches ? phoneSrc : src}
        title={title}
        onLoad={handleLoad}
        className="min-h-0 w-full flex-1 bg-white"
      />
    </dialog>
  );
}

/** Opens the working dashboard over the page, so closing it leads right back. */
export function DemoButton({
  demo,
  className,
  children,
}: {
  demo: RedesignDemo;
  className?: string;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={className}>
        {children}
      </button>
      {isOpen && <DemoDialog demo={demo} onClose={() => setIsOpen(false)} />}
    </>
  );
}
