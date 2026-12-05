import type { DetailedHTMLProps, HTMLAttributes } from "react";

export interface SakugaButtonElement extends HTMLElement {
  disabled: boolean;
  impact: () => void;
  done: () => void;
}

export interface SakugaTabsElement extends HTMLElement {
  selected: number;
  readonly value: string;
}

export interface SakugaTooltipElement extends HTMLElement {
  readonly open: boolean;
  show: (on?: boolean) => void;
  hide: () => void;
}

export interface SakugaToastElement extends HTMLElement {
  readonly open: boolean;
  show: (text?: string) => void;
  hide: () => void;
}

type CustomElementProps<T extends HTMLElement> = DetailedHTMLProps<
  HTMLAttributes<T>,
  T
>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-button": CustomElementProps<SakugaButtonElement> & {
        variant?: "primary" | "secondary";
        disabled?: boolean;
        type?: "button" | "submit";
      };
      "sakuga-tabs": CustomElementProps<SakugaTabsElement> & {
        label?: string;
        selected?: number | string;
      };
      "sakuga-tooltip": CustomElementProps<SakugaTooltipElement> & {
        text?: string;
        label?: string;
      };
      "sakuga-toast": CustomElementProps<SakugaToastElement> & {
        duration?: number | string;
        message?: string;
      };
    }
  }
}
