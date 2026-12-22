import type { ProcessContent } from "@/domain/portfolio";

export const processContent: ProcessContent = {
  heading: "How I work",
  description:
    "One screen from Kaigo Fukushishi, from the first flow to the final UI.",
  steps: [
    {
      title: "User flow",
      body: "Sign-in to certificate, mapped as one path before any screen.",
    },
    {
      title: "Wireframe",
      body: "The home screen in grey boxes, to settle layout and hierarchy.",
    },
    {
      title: "Final UI",
      body: "The same layout, finished in Inter and one blue.",
    },
  ],
  phone: {
    alt: "The Kaigo Fukushishi home screen turning from a step in the user flow into a grey-box wireframe, then into the final UI with the same layout",
    wireframe: {
      path: "/projects/kaigo-fukushishi/home-wireframe",
      widths: [400, 604],
    },
    final: {
      path: "/projects/kaigo-fukushishi/home-final",
      widths: [400, 646],
    },
    frame: {
      path: "/projects/kaigo-fukushishi/home-frame",
      widths: [400, 646],
    },
  },
  closing:
    "I build the frontend too, with AI helping. This site is one example.",
  source: {
    label: "Open the Kaigo case study",
    href: "/work/kaigo-fukushishi",
  },
};
