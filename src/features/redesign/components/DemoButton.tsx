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

/** Room at the end of each demo screen, so the back button never covers the
    last lines, and its messages appear above the button. */
const ROOM_FOR_BACK =
  "body:not(:has(.phone)), .pscroll { padding-bottom: 5.5rem !important } #toasts { margin-bottom: 4.5rem }";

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
    if (!frame) return;
    const style = frame.document.createElement("style");
    style.textContent = ROOM_FOR_BACK;
    frame.document.head.append(style);
    frame.addEventListener(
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
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-white"
    >
      <button type="button" onClick={onClose} className="redesign-pill demo-back">
        <span aria-hidden="true">←</span>
        <span>
          Back<span className="max-sm:sr-only"> to {title}</span>
        </span>
      </button>
      <iframe
        src={window.matchMedia("(max-width: 639px)").matches ? phoneSrc : src}
        title={title}
        onLoad={handleLoad}
        className="block size-full"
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

  /* The open demo is a step in the history, so the phone's back gesture
     closes it instead of leaving the page. */
  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [isOpen]);

  function open() {
    window.history.pushState(null, "");
    setIsOpen(true);
  }

  return (
    <>
      <button type="button" onClick={open} className={className}>
        {children}
      </button>
      {isOpen && <DemoDialog demo={demo} onClose={() => window.history.back()} />}
    </>
  );
}
