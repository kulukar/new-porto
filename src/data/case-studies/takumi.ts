import type { CaseStudy } from "@/domain/portfolio";

export const takumiCaseStudy: CaseStudy = {
  role: "UI/UX Designer",
  platform: "Responsive website",
  shot: {
    image: { path: "/projects/takumi/shot", widths: [640, 1080, 1600] },
    width: 1600,
    height: 1067,
    alt: "Politeknik Takumi homepage with students in front of the campus",
    kind: "window",
  },
  problem: "One website for visitors, students, and four programs",
  context: [
    "Politeknik Takumi's website serves two groups at once: prospective students looking at the campus and its programs, and current students and partners following news and events.",
    "Each study program also needed its own page that still felt like part of the same site.",
  ],
  scope: [
    "Homepage with registration, vision and mission, news, events, projects, and campus life",
    "Profile pages for D3 Mekatronika, D3 Bahasa Jepang, D3 Teknologi Informasi, and D4 Bisnis Digital",
    "Language switcher",
    "Type and color guidelines",
  ],
  decisions: [
    {
      plank: "Four colors",
      title: "One template, four colors",
      body: "All four study program pages share one layout. Each takes its accent color from its own logo: red for Mekatronika, green for Bahasa Jepang, near-black for Teknologi Informasi, and orange for Bisnis Digital. Visitors can tell which program they're looking at, and there's still only one template to maintain.",
      pictures: [
        {
          image: { path: "/projects/takumi/proof-programs-1", widths: [640, 1400] },
          width: 2593,
          height: 1597,
          alt: "Program pages of Bisnis Digital in orange and Teknologi Informasi in black",
          kind: "cutout",
        },
        {
          image: { path: "/projects/takumi/proof-programs-2", widths: [640, 1400] },
          width: 2588,
          height: 1597,
          alt: "Program pages of Mekatronika in red and Bahasa Jepang in green",
          kind: "cutout",
        },
      ],
    },
    {
      plank: "Easy to join",
      title: "Registration is always close",
      body: "The homepage hero has two buttons: Pendaftaran (register) and Proses Pendaftaran (how registration works). Program pages keep a Daftar Disini button in the header, next to the call center number and email.",
      pictures: [
        {
          image: { path: "/projects/takumi/proof-register", widths: [640, 1400] },
          width: 1792,
          height: 936,
          alt: "Homepage hero with the buttons Pendaftaran and Proses Pendaftaran",
          kind: "window",
        },
      ],
    },
    {
      plank: "Language bar",
      title: "Language choice up front",
      body: "The language switcher sits in a bar right under the main navigation, where visitors see it on arrival.",
      pictures: [
        {
          image: { path: "/projects/takumi/proof-language", widths: [640, 1400] },
          width: 1472,
          height: 311,
          alt: "Language switcher in a blue bar right under the main navigation",
          kind: "window",
        },
      ],
    },
    {
      plank: "Campus life",
      title: "Campus life gets real space",
      body: "News, upcoming events, student projects, and campus life each have their own homepage section with dates and photos. Prospective students get a sense of what studying there is actually like.",
      pictures: [
        {
          image: { path: "/projects/takumi/proof-campus", widths: [640, 1400] },
          width: 2880,
          height: 1800,
          alt: "Homepage sections for news, projects, events, and campus life",
          kind: "window",
        },
      ],
    },
  ],
  visualSystem: {
    fonts: [{ name: "Open Sans", usage: "All text across the main site and program pages" }],
    colors: [
      { name: "Dark", hex: "#1F1F1F", usage: "Text and base" },
      { name: "White", hex: "#FFFFFF", usage: "Surfaces" },
      { name: "Mekatronika", hex: "#871517", usage: "D3 Mekatronika accent" },
      { name: "Bahasa Jepang", hex: "#016535", usage: "D3 Bahasa Jepang accent" },
      { name: "Teknologi Informasi", hex: "#1F1F1F", usage: "D3 Teknologi Informasi accent" },
      { name: "Bisnis Digital", hex: "#9D3502", usage: "D4 Bisnis Digital accent" },
    ],
  },
  screens: [
    {
      imageSrc: "/projects/takumi/Galeri1.webp",
      imageAlt: "Politeknik Takumi homepage sections: vision and mission, latest news, projects and research, upcoming events, and campus life",
      title: "Homepage sections",
      body: "Below the hero, the homepage moves from who Takumi is (vision and mission in tabs) to what's happening there: a news carousel, student projects and research, upcoming events with date and location, campus life, and non-academic activities. Every item has a date, so the page shows the campus is active.",
    },
    {
      imageSrc: "/projects/takumi/Galeri2.webp",
      imageAlt: "Program profile pages for D4 Bisnis Digital in orange and D3 Teknologi Informasi in black",
      title: "Program pages: Bisnis Digital and Teknologi Informasi",
      body: "Every program page has the same header: the program's own logo, the call center number and email, a Daftar Disini button, and a menu for the program's info, student association, and contact. The hero names the program and level, with a sign-up button right under it.",
    },
    {
      imageSrc: "/projects/takumi/Galeri3.webp",
      imageAlt: "Program profile pages for D3 Mekatronika in red and D3 Bahasa Jepang in green",
      title: "Program pages: Mekatronika and Bahasa Jepang",
      body: "The same template in red and green. Only the accent color and logo change, which is enough for each program to feel like its own place while still clearly belonging to Takumi.",
    },
    {
      imageSrc: "/projects/takumi/Galeri4.webp",
      imageAlt: "Takumi style guide with Open Sans and program colors next to all program pages and homepage sections",
      title: "Style guide and the full set",
      body: "Open Sans for everything, a dark base, and one accent color per program, each with its hex code documented so the pages stay consistent when someone else updates them.",
    },
  ],
  outcome: {
    short: "Live, and still being updated.",
    body: "The website is live and makes information easier to find for prospective students, current students, and campus staff. It keeps being updated, so it no longer matches these screens exactly.",
    link: { label: "takumi.ac.id", href: "https://takumi.ac.id/" },
  },
};
