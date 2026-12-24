import type { RedesignPageContent } from "@/domain/portfolio";
import {
  gensetLabScreens,
  groundFaultMonitorScreens,
} from "@/data/redesign-screens";

const GENSET_LAB = { title: "Genset Lab", href: "/redesigns/genset-lab" };
const GROUND_FAULT_MONITOR = {
  title: "Ground Fault Monitor",
  href: "/redesigns/ground-fault-monitor",
};

export const gensetLab: RedesignPageContent = {
  ...GENSET_LAB,
  description:
    "My redesign of Smart Classroom, a dashboard for a diesel generator lab. Kill the engine, start it again, and look through every screen.",
  project: { title: "Smart Classroom", href: "/work/smart-classroom#redesign" },
  next: GROUND_FAULT_MONITOR,
  demo: { src: "/demos/genset-lab/index.html", title: "Genset Lab" },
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
  frameGroups: gensetLabScreens,
};

export const groundFaultMonitor: RedesignPageContent = {
  ...GROUND_FAULT_MONITOR,
  description:
    "My redesign of Ground Detector, a dashboard that watches locomotive motors for ground faults. Pick a wheel, and look through every screen.",
  project: { title: "Ground Detector", href: "/work/ground-detector#redesign" },
  next: GENSET_LAB,
  demo: {
    src: "/demos/ground-fault-monitor/index.html",
    phoneSrc: "/demos/ground-fault-monitor/index.html#m-home",
    title: "Ground Fault Monitor",
  },
  points: [
    {
      title: "The locomotive is the interface",
      body: "Each traction motor sits on its own wheel. The one with the most faults shows up before you read a single number.",
      picture: {
        image: { path: "/projects/ground-detector/proof-new-locomotive", widths: [640, 1400] },
        width: 1400,
        height: 574,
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
  frameGroups: groundFaultMonitorScreens,
};

export const redesigns = [groundFaultMonitor, gensetLab] as const;
