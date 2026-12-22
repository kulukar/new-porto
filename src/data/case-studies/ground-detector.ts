import type { CaseStudy } from "@/domain/portfolio";

export const groundDetectorCaseStudy: CaseStudy = {
  role: "UI/UX Designer & Frontend Developer",
  platform: "Web dashboard",
  shot: {
    image: { path: "/projects/ground-detector/shot", widths: [640, 1094] },
    width: 1094,
    height: 816,
    alt: "Ground Detector dashboard with ground event totals, trends, and the locomotives with the most events",
    kind: "window",
  },
  screenNote: "The original design, shown with sample data.",
  problem: "Raw sensor logs over here, an answer over there",
  context: [
    "Ground Detector tracks ground faults on KAI locomotives. Sensors on each traction motor log ground events and leakage current, and the data is grouped by depot.",
    "It has three kinds of users: depots, Balai Yasa (KAI's maintenance workshops), and the head office. Balai Yasa and the head office look across many depots and share the same flow. Depot staff work with the locomotives at their own depot, so they get a flow of their own.",
    "All of them need to know which locomotives have a problem right now and where it comes from. Raw sensor logs don't answer that on their own, so the job was to turn them into something you can read in a few seconds.",
  ],
  userGoal:
    "Understand the current condition of the railway system without having to dig through raw technical data.",
  scope: [
    "Dashboard with event totals, monthly trends, and the top five locomotives",
    "Live monitoring map with a status card for each locomotive",
    "Analytics per locomotive and per traction motor (TM1 to TM5)",
    "Management for depots, locomotives, sensors, and analyzers",
    "User management and an activity log",
    "Two flows for three roles: one for depots, one shared by Balai Yasa and the head office",
  ],
  decisions: [
    {
      plank: "Two flows",
      title: "Two flows for three roles",
      body: "Balai Yasa and the head office both oversee many depots, so instead of designing them separately they share one flow built around comparing depots and locomotives. Depots get their own flow, scoped to the locomotives they actually handle. Three roles, but only two flows to design, build, and maintain.",
      flows: [
        { roles: ["Depot"], covers: "Their own locomotives" },
        { roles: ["Balai Yasa", "Head office"], covers: "Every depot, compared" },
      ],
    },
    {
      plank: "Three statuses",
      title: "Three statuses, used everywhere",
      body: "Every locomotive is Normal, Grounded, or Offline. The same three labels and colors appear in the dashboard chart, the live monitoring cards, and the analytics table, so you only learn them once.",
      pictures: [
        {
          image: { path: "/projects/ground-detector/proof-statuses", widths: [640, 940] },
          width: 940,
          height: 390,
          alt: "Six locomotive cards, each marked Normal, Grounded, or Offline",
          kind: "window",
        },
      ],
    },
    {
      plank: "Fleet to motor",
      title: "Drill down from fleet to motor",
      body: "The dashboard shows totals and the five locomotives with the most events. From there you open one locomotive, then a single traction motor to see its event history and leakage current. Each level answers one question instead of showing everything at once.",
      pictures: [
        {
          image: { path: "/projects/ground-detector/proof-locomotive", widths: [640, 1130] },
          width: 1130,
          height: 698,
          alt: "Analytics page of locomotive CC201 7804 with its total ground events and monthly chart",
          kind: "window",
          caption: "One locomotive",
        },
        {
          image: { path: "/projects/ground-detector/proof-fleet", widths: [291] },
          width: 291,
          height: 350,
          alt: "Bar chart of the locomotives with the most ground events",
          kind: "window",
          caption: "The five with the most events",
        },
        {
          image: { path: "/projects/ground-detector/proof-motor", widths: [460] },
          width: 460,
          height: 360,
          alt: "Bar chart of ground events per traction motor, highest on TM3",
          kind: "window",
          caption: "One motor",
        },
      ],
    },
    {
      plank: "Last updated",
      title: "Show when data was last updated",
      body: "Live monitoring cards put the last update time next to the status. A sensor that stopped reporting can look fine at a glance, and the timestamp tells you whether the reading is still current.",
      pictures: [
        {
          image: { path: "/projects/ground-detector/proof-updated", widths: [320] },
          width: 320,
          height: 185,
          alt: "Card of locomotive LOC-2387, marked Grounded, last updated 5 minutes ago",
          kind: "window",
        },
      ],
    },
    {
      plank: "Kept apart",
      title: "Monitoring and admin kept apart",
      body: "The sidebar separates Overview (dashboard, live monitoring, analytics) from Management (depots, locomotives, sensors, analyzers, users). Adding or editing a record opens a modal, so you stay on the list you were working in.",
      pictures: [
        {
          image: { path: "/projects/ground-detector/proof-sidebar", widths: [246] },
          width: 246,
          height: 670,
          alt: "Sidebar with Overview and Management as two separate groups",
          kind: "window",
        },
      ],
    },
    {
      plank: "Status colors",
      title: "Color is saved for meaning",
      body: "The interface is mostly navy and white, set in Inter. Red, yellow, green, and blue are kept for status and charts, so anything colorful on screen is telling you something.",
      pictures: [
        {
          image: { path: "/projects/ground-detector/proof-color", widths: [640, 1155] },
          width: 1155,
          height: 367,
          alt: "Analytics table where only the status labels have a color",
          kind: "window",
        },
      ],
    },
  ],
  visualSystem: {
    fonts: [{ name: "Inter", usage: "Every piece of text, from headings to table data" }],
    colors: [
      { name: "Navy", hex: "#00105E", usage: "Sidebar, primary buttons, headings" },
      { name: "White", hex: "#FFFFFF", usage: "Surfaces and cards" },
      { name: "Red", hex: "#EF4444", usage: "Grounded status" },
      { name: "Green", hex: "#22C55E", usage: "Normal status" },
      { name: "Yellow", hex: "#EFE444", usage: "Chart series" },
      { name: "Blue", hex: "#248EDE", usage: "Chart series" },
    ],
  },
  screens: [
    {
      imageSrc: "/projects/ground-detector/Galeri1.webp",
      imageAlt:
        "Ground Detector dashboard for Balai Yasa, live monitoring map with locomotive status cards, and a TM3 ground details table",
      title: "Dashboard, live monitoring, and motor details",
      body: "The dashboard opens with the total number of ground events and how they split across statuses, a monthly chart you can switch between the last 1, 3, or 6 months, and the five locomotives with the most events. Live monitoring puts every locomotive on a map of Java, with a card per unit showing status, location, and last update. View Detail leads to a breakdown per traction motor, like TM3, listing the locomotives and depots where that fault shows up most.",
    },
    {
      imageSrc: "/projects/ground-detector/Galeri2.webp",
      imageAlt:
        "Ground Detector analytics table of locomotives and the detail view for locomotive CC201 7804 with event, traction motor, and leakage current charts",
      title: "Analytics, from the list to one locomotive",
      body: "Analytics starts as a table of every locomotive with its sensor, depot, status, and total ground events, filterable by depot, installation place, and status. Data logs can also be uploaded by hand. Opening a locomotive shows its own event count, monthly chart, trend, distribution across traction motors TM1 to TM5, and ground leakage current over the year.",
    },
    {
      imageSrc: "/projects/ground-detector/Galeri3.webp",
      imageAlt:
        "Ground Detector depot and locomotive management tables with add and edit modals",
      title: "Managing depots and locomotives",
      body: "Depots and locomotives are managed from plain tables. Each locomotive is linked to a depot, an analyzer ID, and a sensor ID, which is what ties sensor data back to a physical unit. Add and edit forms open as modals with dropdowns, so IDs are picked from a list instead of typed by hand.",
    },
    {
      imageSrc: "/projects/ground-detector/Galeri4.webp",
      imageAlt:
        "Ground Detector style guide with Inter typography and color palette next to an overview of all main screens",
      title: "Style guide and the full set",
      body: "The visual system stays small: Inter for all text, a deep navy base, and a handful of supporting colors that mostly carry status. The overview shows it holding together across login, dashboard, live monitoring, analytics, and management.",
    },
  ],
  outcome: {
    short: "In use at every KAI locomotive depot in Indonesia, last I heard.",
    body: "Last I heard, the depot version is in use at every KAI locomotive depot in Indonesia. Balai Yasa and the head office run on the shared flow.",
  },
  redesign: {
    heading: "And past the bridge",
    intro:
      "Once the work with KAI was done, I redesigned it on my own. It's an exploration, not a KAI product, and the island, depots, and names in it are made up.",
    before: {
      image: { path: "/projects/ground-detector/shot", widths: [640, 1094] },
      width: 1094,
      height: 816,
      alt: "The original dashboard with a navy sidebar and colorful charts",
      kind: "window",
      caption: "The original",
    },
    after: {
      image: { path: "/projects/ground-detector/proof-new-dashboard", widths: [640, 1400] },
      width: 1440,
      height: 1240,
      alt: "The redesigned dashboard, black and white with a locomotive drawing at the top",
      kind: "window",
      caption: "My redesign",
    },
    points: [
      {
        title: "The locomotive is the interface",
        body: "Each traction motor sits on its own wheel. The one with the most faults shows up before you read a single number.",
        picture: {
          image: { path: "/projects/ground-detector/proof-new-locomotive", widths: [640, 900] },
          width: 900,
          height: 360,
          alt: "Side view of a locomotive with a count under each wheel and TM3 circled in red",
          kind: "window",
        },
      },
      {
        title: "Every fault gets an owner",
        body: "Detect, acknowledge, assign, repair, resolve. Workshop and depot follow the same event, and the depot can do its part from a phone.",
        picture: {
          image: { path: "/projects/ground-detector/proof-new-phones", widths: [640, 1235] },
          width: 1235,
          height: 852,
          alt: "Three phone screens: the depot today, the progress of one event, and notes with photos",
          kind: "cutout",
        },
      },
    ],
  },
};
