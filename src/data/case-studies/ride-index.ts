import type { CaseStudy } from "@/domain/portfolio";

export const rideIndexCaseStudy: CaseStudy = {
  role: "UI/UX Designer & Frontend Developer",
  platform: "Web dashboard",
  context: [
    "Ride Index measures how comfortable a train ride is. A vibration sensor travels with the train between two stations, and the system turns its readings into a ride index score along the route.",
    "Operators at KAI use it to find which trains and which stretches of track need attention. The data underneath is vibration on three axes, sampled over hundreds of kilometers, which is a lot to ask anyone to read directly.",
  ],
  userGoal:
    "Understand the current condition of the locomotive and railway system through real-time data and visual insights.",
  scope: [
    "Dashboard with key numbers and a ride quality heatmap of the route",
    "Assessments: start a run, follow its status, review the result",
    "Assessment detail with telemetry, device info, and vibration charts",
    "Analytics per train, with history, comparison, and map playback",
    "User management and master data",
  ],
  decisions: [
    {
      title: "Every score comes with words",
      body: "A ride index of 3.25 means little to most people. Each score is paired with a plain label, from \"Just noticeable\" to \"Extremely unpleasant\", following the Sperling ride comfort scale. The summary charts by train and by track use the same seven labels.",
    },
    {
      title: "Operators set the threshold",
      body: "The map has separate heatmap and ride index thresholds. The operator decides what counts as a problem, and the map highlights the sections that cross that line.",
    },
    {
      title: "An assessment has a clear lifecycle",
      body: "Each run moves from Recording to Unanalyzed to Analyzed, shown as a status badge. Runs are grouped under their train in an expandable row, so a train's full history is one click away without leaving the list.",
    },
    {
      title: "Compare and replay",
      body: "In analytics you can tick two runs of the same train to compare them, and replay a run on the map to see where along the route the rough sections happened.",
    },
    {
      title: "Map first, details on the side",
      body: "The assessment detail keeps the map and the two headline numbers up front. Train, device, ride index, and vibration data sit in a side panel, and the time and frequency charts are further down for whoever needs to go deeper.",
    },
  ],
  screens: [
    {
      imageSrc: "/projects/ride-index/Galeri1.webp",
      imageAlt: "Ride Index dashboard with key numbers, a heatmap of Java with ride index flags, and summaries by train and by track",
      title: "Dashboard",
      body: "Four numbers up top: distance measured, total assessments, trains measured, and the average ride index. Below them, a map of the network shows the heatmap and ride index flags, with both thresholds right above it. The summaries by train and by track use the same seven comfort labels, so the charts read in words, not just numbers.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri2.webp",
      imageAlt: "Assessment list grouped by train with an expanded row of runs and the Create New Assessment panel",
      title: "Assessments, grouped by train",
      body: "Each train is one row with its route, total assessments, and the status of its latest run. Expanding it shows every run with the operator, time, and status. A new assessment only needs five inputs: train, date, device serial number, and the start and end stations.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri3.webp",
      imageAlt: "Assessment history list of all runs across trains with the Create New Assessment panel",
      title: "Assessment history",
      body: "The second tab flips the same data into one flat list of every run across all trains, for when you're looking for a specific run rather than a specific train.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri4.webp",
      imageAlt: "Assessment detail for KA Lodaya with the route map, ride index score, and telemetry side panel",
      title: "Assessment detail",
      body: "One run, start to finish. The map shows where along the route the ride got rough, next to the distance covered and the ride index. The side panel holds the telemetry: train, device, speed, average and max ride index with its interpretation, and peak and average vibration on the X, Y, and Z axes. Time and frequency domain charts follow below.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri5.webp",
      imageAlt: "Analytics overview by train with expandable runs and a compare option, next to the analytics history list",
      title: "Analytics and comparison",
      body: "Analytics shows the average and max ride index for each train. Opening a train lists its runs, and ticking two of them compares them side by side. A history tab lists every analyzed run on its own.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri6.webp",
      imageAlt: "Detail analytics for KA Lodaya with a playable route map, ride index numbers, and telemetry details",
      title: "Replaying a run on the map",
      body: "The detail view adds playback controls to the map, so a run can be replayed along the route. Clicking a flag on the map opens the ride index details for that spot.",
    },
    {
      imageSrc: "/projects/ride-index/Galeri7.webp",
      imageAlt: "Detail analytics with threshold controls, route map, key numbers, and a ride index interpretation chart by track length",
      title: "How much of the track is rough",
      body: "The interpretation chart turns the run into kilometers per comfort level, from Just noticeable up to Extremely unpleasant. It answers the question operators actually ask: how much of this route needs work.",
    },
  ],
};
