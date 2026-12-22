export interface HeroArtworkLayerBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ResponsiveImageSet {
  path: string;
  widths: readonly number[];
}

export interface PlaceholderImageSet extends ResponsiveImageSet {
  placeholder: string;
}

/** What the hero character looks like at each moment. */
export type CharacterPose = "hold" | "gasp" | "talk";

export interface HeroKiteSail {
  src: string;
  colors: readonly [string, string];
}

export interface HeroArtwork {
  width: number;
  height: number;
  sky: PlaceholderImageSet;
  skyRimSrc: string;
  meadow: ResponsiveImageSet;
  trees: ResponsiveImageSet;
  treesBox: HeroArtworkLayerBox;
  characterSrcs: Record<CharacterPose, string>;
  characterAlt: string;
  kites: readonly HeroKiteSail[];
}

export interface CharacterThought {
  id: string;
  message: string;
  href?: string;
}

export interface HeroContent {
  title: string;
  description: string;
  artwork: HeroArtwork;
  greeting: CharacterThought;
  moodReactions: Record<"day" | "night", CharacterThought>;
  thoughts: readonly CharacterThought[];
}

export interface CaseStudyDecision {
  title: string;
  body: string;
}

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudyScreen {
  imageSrc: string;
  imageAlt: string;
  title: string;
  body: string;
}

export interface CaseStudyVisualSystem {
  fonts: readonly { name: string; usage: string }[];
  colors: readonly { name: string; hex: string; usage: string }[];
}

export interface CaseStudy {
  role: string;
  platform: string;
  context: readonly string[];
  userGoal?: string;
  scope?: readonly string[];
  decisions: readonly CaseStudyDecision[];
  visualSystem?: CaseStudyVisualSystem;
  screens?: readonly CaseStudyScreen[];
  outcome?: {
    body: readonly string[];
    metrics?: readonly CaseStudyMetric[];
  };
  reflection?: string;
}

export interface ProjectSlot {
  slug: string;
  title: string;
  /** One sentence on the problem and what came out of it. */
  summary: string;
  shortDescription: string;
  discipline: string;
  /** What Sareh did on it, short enough for a caption. */
  contribution: string;
  client?: string;
  period?: string;
  cover?: PlaceholderImageSet;
  imageAlt: string;
  userFlowSrc?: string;
  wireframeSrc?: string;
  gallery?: readonly string[];
  /** The screen pegged to the line on the Work page. */
  lineShot: ProjectShot;
  caseStudy?: CaseStudy;
}

export interface ProjectShot {
  image: ResponsiveImageSet;
  width: number;
  height: number;
  alt: string;
  /** A browser window gets rounded corners, phones are already cut out. */
  kind: "window" | "phones";
}

/** A project shown on the home page: one stop on the walk. */
export interface FeaturedProject {
  slug: string;
  shot: ProjectShot;
}

export interface SelectedWorkContent {
  heading: string;
  /** The hero's meadow at three times of day, crossfaded while scrolling. */
  skies: Record<"day" | "dusk" | "night", ResponsiveImageSet>;
  featured: readonly FeaturedProject[];
  projects: readonly ProjectSlot[];
}

export interface ProcessStep {
  title: string;
  body: string;
}

export interface ProcessContent {
  heading: string;
  description: string;
  /** Three stages of one screen: user flow, wireframe, final UI. */
  steps: readonly [ProcessStep, ProcessStep, ProcessStep];
  phone: {
    alt: string;
    wireframe: ResponsiveImageSet;
    /** Cut out with its phone frame, which the other stages sit inside. */
    final: ResponsiveImageSet;
    /** The same phone frame with an empty screen, laid over every stage. */
    frame: ResponsiveImageSet;
  };
  closing: string;
  source: { label: string; href: string };
}

export interface PlaygroundExperiment {
  id: string;
  title: string;
  description: string;
  /** 16:10 screens, shown one at a time. */
  screens: readonly { image: ResponsiveImageSet; alt: string }[];
}

export interface PlaygroundContent {
  heading: string;
  description: string;
  /** Only shown with reduced motion, when the shared painting stays on the sky. */
  meadow: ResponsiveImageSet;
  characterSrc: string;
  experiments: readonly PlaygroundExperiment[];
}

export type SocialPlatform =
  "linkedin" | "resume" | "dribbble" | "behance" | "instagram" | "github";

export interface SocialLinkItem {
  platform: SocialPlatform;
  label: string;
  href: string;
}

export interface ContactContent {
  heading: string;
  description: string;
  email: string;
  socialLabel: string;
  socialLinks: readonly SocialLinkItem[];
  copyright: string;
  /** The night painting behind the footer. */
  sky: ResponsiveImageSet;
}

export interface Workplace {
  id: string;
  company: string;
  role: string;
  period: string;
  /** What Sareh worked on there, in one line. */
  note: string;
  caseStudies: readonly { slug: string; label: string }[];
  kite: {
    src: string;
    /** For the tail: its ribbon and first bows, then the bows between them. */
    colors: readonly [string, string];
  };
}

export interface DesignPrinciple {
  title: string;
  body: string;
  caseStudy: { slug: string; label: string };
}

export interface AboutContent {
  heading: string;
  intro: string;
  characterSrc: string;
  characterAlt: string;
  workHeading: string;
  /** Newest first. */
  workplaces: readonly Workplace[];
  thinkingHeading: string;
  principles: readonly DesignPrinciple[];
  meadow: Record<"day" | "night", ResponsiveImageSet>;
}
