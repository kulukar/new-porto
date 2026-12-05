import type { CaseStudy } from "@/domain/portfolio";

export const smartClassroomCaseStudy: CaseStudy = {
  role: "UI/UX Designer & Frontend Developer",
  platform: "Web app",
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
      title: "Gauges for a glance, numbers for study",
      body: "RPM, torque, power, voltage, current, and temperature each get a gauge with green-to-red zones, so you can tell right away if something is off. Next to them, exact values are shown with their expected range, which is what students need when they write up the experiment.",
    },
    {
      title: "Recording is always visible",
      body: "While a session is being recorded, a red Recording badge and a timer stay in the header on every page. Nobody has to wonder whether the experiment is being saved.",
    },
    {
      title: "The emergency stop is hard to miss",
      body: "Start Engine and Emergency sit side by side in the control panel, in green and red, right under the RPM and brake controls. With a real engine running, the stop button can't be tucked away in a menu.",
    },
    {
      title: "Replay with a filter",
      body: "Playback loads a saved recording and plots every parameter over time. With that many lines the chart gets noisy fast, so a parameter filter lets you keep only the ones you're looking at.",
    },
    {
      title: "Monospace for live numbers",
      body: "Readings are set in IBM Plex Mono so the digits don't shift around as values update. The rest of the interface uses DM Sans, with green as the main color.",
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
};
