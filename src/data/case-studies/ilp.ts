import type { CaseStudy } from "@/domain/portfolio";

export const ilpCaseStudy: CaseStudy = {
  role: "Freelance UI/UX Designer",
  platform: "Responsive website",
  shot: {
    image: { path: "/projects/ilp/shot", widths: [640, 1080, 1600] },
    width: 1600,
    height: 1067,
    alt: "International Language Professional landing page with the sign-up button under the headline",
    kind: "window",
  },
  problem: "Explain the courses, then make signing up easy",
  context: [
    "International Language Professional (ILP) runs English and Japanese courses in Jababeka, Cikarang. They needed a landing page that explains what they offer and gets people to sign up.",
    "Mobile was a priority from the start, so every section was designed to read just as well on a phone as on a laptop.",
  ],
  scope: [
    "Hero with one sign-up action",
    "About ILP",
    "What you get from studying there",
    "Course options",
    "Contact",
  ],
  decisions: [
    {
      plank: "One action",
      title: "One action, repeated",
      body: "\"Daftar Sekarang\" (sign up now) sits in the navbar and again under the headline. Wherever you are on the page, the next step is the same.",
      pictures: [
        {
          image: { path: "/projects/ilp/proof-action", widths: [640, 1400] },
          width: 1630,
          height: 676,
          alt: "Landing page with a sign-up button in the navbar and another under the headline",
          kind: "window",
        },
      ],
    },
    {
      plank: "Rating nearby",
      title: "Proof next to the button",
      body: "The rating and review count sit right under the main button, at the moment people are deciding whether to sign up.",
      pictures: [
        {
          image: { path: "/projects/ilp/proof-rating", widths: [640, 692] },
          width: 692,
          height: 296,
          alt: "Sign-up button with a 4.9 rating from more than 200 reviews right under it",
          kind: "window",
        },
      ],
    },
    {
      plank: "Clear menu",
      title: "Navigation that answers real questions",
      body: "The menu follows what a prospective student wants to know: what courses there are, who ILP is, which course fits, and how to get in touch.",
      pictures: [
        {
          image: { path: "/projects/ilp/proof-menu", widths: [640, 663] },
          width: 663,
          height: 101,
          alt: "Menu with Kursus, Tentang Kami, Pilihan Kursus, and Kontak",
          kind: "window",
        },
      ],
    },
  ],
  outcome: {
    short: "Live, with an easier way to sign up.",
    body: "The website is live. It's there for students, and signing up is the main thing it made easier.",
    link: { label: "ilp-cikarang.vercel.app", href: "https://ilp-cikarang.vercel.app/" },
  },
};
