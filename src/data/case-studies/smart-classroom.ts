import type { CaseStudy } from "@/domain/portfolio";

export const smartClassroomCaseStudy: CaseStudy = {
  role: "UI/UX Designer & Frontend Developer",
  platform: "Web app",
  shot: {
    image: { path: "/projects/smart-classroom/shot", widths: [640, 1080, 1738] },
    width: 1738,
    height: 1013,
    alt: "Smart Classroom dashboard with engine controls, gauges, and power readings",
    kind: "window",
  },
  problem: "A control panel in class, study material after it",
  context: [
    "PLTD Smart Classroom runs in a diesel generator lab. Lecturers operate the generator during class, students follow the readings in real time, and each session can be recorded and replayed later.",
    "So the same screens have to work as a control panel during the experiment and as study material afterwards. Those are two different jobs, and the layout needed to handle both.",
  ],
  userGoal:
    "Make it easier for teachers and students to access learning materials, join classes, and manage learning activities in one place.",
  scope: [
    "Live generator dashboard with engine controls",
    "Power, electrical output, gas analyzer, and thermal readings",
    "Session recording and performance playback",
    "Recording and playback history with export",
    "Class, user, and device management",
  ],
  decisions: [
    {
      plank: "Glance or study",
      title: "Gauges for a glance, numbers for study",
      body: "RPM, torque, power, voltage, current, and temperature each get a gauge with green-to-red zones, so you can tell right away if something is off. Next to them, exact values are shown with their expected range, which is what students need when they write up the experiment.",
      pictures: [
        {
          image: { path: "/projects/smart-classroom/proof-gauges", widths: [640, 1363] },
          width: 1363,
          height: 337,
          alt: "Gauges for RPM and torque next to exact readings with their expected range",
          kind: "window",
        },
      ],
    },
    {
      plank: "Always recording",
      title: "Recording is always visible",
      body: "While a session is being recorded, a red Recording badge and a timer stay in the header on every page. Nobody has to wonder whether the experiment is being saved.",
      pictures: [
        {
          image: { path: "/projects/smart-classroom/proof-recording", widths: [585] },
          width: 585,
          height: 110,
          alt: "Page header with a red Recording badge and a timer",
          kind: "window",
        },
      ],
    },
    {
      plank: "Emergency stop",
      title: "The emergency stop is hard to miss",
      body: "Start Engine and Emergency sit side by side in the control panel, in green and red, right under the RPM and brake controls. With a real engine running, the stop button can't be tucked away in a menu.",
      pictures: [
        {
          image: { path: "/projects/smart-classroom/proof-emergency", widths: [640, 697] },
          width: 697,
          height: 476,
          alt: "Engine control panel with a green Start Engine and a red Emergency button",
          kind: "window",
        },
      ],
    },
    {
      plank: "Replay filter",
      title: "Replay with a filter",
      body: "Playback loads a saved recording and plots every parameter over time. With that many lines the chart gets noisy fast, so a parameter filter lets you keep only the ones you're looking at.",
      pictures: [
        {
          image: { path: "/projects/smart-classroom/proof-replay", widths: [640, 1224] },
          width: 1224,
          height: 1060,
          alt: "Playback of a recording with every parameter plotted over time and a parameter filter",
          kind: "window",
        },
      ],
    },
    {
      plank: "Steady numbers",
      title: "Monospace for live numbers",
      body: "Readings are set in IBM Plex Mono so the digits don't shift around as values update. The rest of the interface uses DM Sans, with green as the main color.",
      pictures: [
        {
          image: { path: "/projects/smart-classroom/proof-numbers", widths: [640, 697] },
          width: 697,
          height: 613,
          alt: "Power and electrical readings set in a monospace font",
          kind: "window",
        },
      ],
    },
  ],
  visualSystem: {
    fonts: [
      { name: "DM Sans", usage: "Interface text, headings, and labels" },
      { name: "IBM Plex Mono", usage: "Live readings and other numbers" },
    ],
    colors: [
      { name: "Green", hex: "#16B364", usage: "Base: active navigation and primary actions" },
      { name: "Black", hex: "#000000", usage: "Text" },
      { name: "Red", hex: "#EF4444", usage: "Recording, Emergency, and the top gauge zone" },
      { name: "Yellow", hex: "#EFE444", usage: "Middle gauge zone" },
      { name: "Bright green", hex: "#22C55E", usage: "Start Engine and Operational status" },
      { name: "Blue", hex: "#248EDE", usage: "Export and secondary actions" },
    ],
  },
  screens: [
    {
      imageSrc: "/projects/smart-classroom/Galeri1.webp",
      imageAlt: "Performance playback with a multi-parameter chart next to the users management table",
      title: "Performance playback and users",
      body: "Playback lets a lecturer or student pick a saved recording and load it back into the generator view, with every parameter plotted over time. Users are managed from a simple searchable table with name, role, and email.",
    },
    {
      imageSrc: "/projects/smart-classroom/Galeri2.webp",
      imageAlt: "Recording history and playback history tables with filters and an Export All button",
      title: "Recording and playback history",
      body: "Two tabs keep the two kinds of records apart. Recording history lists raw sessions with who recorded them and how long they ran. Playback history lists experiments, like fuel consumption against load, with who performed them and a short remark on the result. Both can be filtered by date and person and exported in one go.",
    },
    {
      imageSrc: "/projects/smart-classroom/Galeri3.webp",
      imageAlt: "Class management table and class detail page with student count, experiments done, lecturer, and activity log",
      title: "Classes",
      body: "Class management lists each class with its lecturer, semester, schedule, and number of students. A class page opens with four numbers (students, experiments done, active lecturers, recent activity), then the lecturer, then an activity log of every experiment run in that class.",
    },
    {
      imageSrc: "/projects/smart-classroom/Galeri4.webp",
      imageAlt: "Smart Classroom style guide with DM Sans, IBM Plex Mono, and color palette next to the dashboard and other screens",
      title: "Style guide and the full set",
      body: "The style guide pairs DM Sans with IBM Plex Mono and keeps green as the main color. The full dashboard shows how far the readings go: power and performance, electrical output, gas analyzer, and thermal performance, each in its own block.",
    },
  ],
  outcome: {
    short: "In use on campus at Politeknik Negeri Semarang.",
    body: "Students and lecturers at Politeknik Negeri Semarang use it on campus. Students get to see how a generator works, because they monitor it live on the web.",
  },
  redesign: {
    heading: "And past the bridge",
    intro:
      "After the project I redesigned it on my own and called it Genset Lab. It's an exploration, not the version the campus uses, and the names and readings in it are made up.",
    before: {
      image: { path: "/projects/smart-classroom/shot", widths: [640, 1080, 1738] },
      width: 1738,
      height: 1013,
      alt: "The original dashboard with a sidebar, a small photo of the generator, and multicolored gauges",
      kind: "window",
      caption: "The original",
    },
    after: {
      image: { path: "/projects/smart-classroom/proof-new-dashboard", widths: [640, 1400] },
      width: 1440,
      height: 1098,
      alt: "The redesigned dashboard with a large cutaway generator between the controls and the readings",
      kind: "window",
      caption: "My redesign",
    },
    points: [
      {
        title: "The generator explains itself",
        body: "The photo became a cutaway, and each reading points at the part it comes from. Green marks the parts that move the energy along, so students can follow it from fuel to electricity.",
        picture: {
          image: { path: "/projects/smart-classroom/proof-new-engine", widths: [640, 1200] },
          width: 728,
          height: 612,
          alt: "Cutaway generator with lines from temperature, engine speed, NOx, torque, and active power to their parts",
          kind: "window",
        },
      },
      {
        title: "One lane for each reading",
        body: "Playback used to draw every line in one chart. Now each reading gets its own lane on a shared timeline, so you can see what the torque did at the moment the voltage dipped.",
        picture: {
          image: { path: "/projects/smart-classroom/proof-new-playback", widths: [640, 1400] },
          width: 1392,
          height: 660,
          alt: "Playback with six readings in separate lanes and one playhead across all of them",
          kind: "window",
        },
      },
    ],
    demo: {
      src: "/demos/genset-lab/index.html",
      title: "Genset Lab demo",
      heading: "Go on, press the red button",
      body: "This one really runs. Change the speed, pull the emergency stop, then open Playback and replay a run. The data is made up, so nothing can break.",
      poster: {
        image: { path: "/projects/smart-classroom/proof-new-engine", widths: [640, 1200] },
        width: 728,
        height: 612,
        alt: "",
        kind: "window",
      },
    },
  },
};
