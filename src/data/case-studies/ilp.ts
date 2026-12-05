import type { CaseStudy } from "@/domain/portfolio";

export const ilpCaseStudy: CaseStudy = {
  role: "Freelance UI/UX Designer",
  platform: "Responsive website",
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
      title: "One action, repeated",
      body: "\"Daftar Sekarang\" (sign up now) sits in the navbar and again under the headline. Wherever you are on the page, the next step is the same.",
    },
    {
      title: "Proof next to the button",
      body: "The rating and review count sit right under the main button, at the moment people are deciding whether to sign up.",
    },
    {
      title: "Navigation that answers real questions",
      body: "The menu follows what a prospective student wants to know: what courses there are, who ILP is, which course fits, and how to get in touch.",
    },
  ],
};
