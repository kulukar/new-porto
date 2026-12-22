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

export interface HeroArtwork {
  width: number;
  height: number;
  sky: PlaceholderImageSet;
  skyRimSrc: string;
  meadow: ResponsiveImageSet;
  trees: ResponsiveImageSet;
  treesBox: HeroArtworkLayerBox;
  characterSrc: string;
  characterAlt: string;
  characterHoverSrc: string;
  characterHoverAlt: string;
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
  shortDescription: string;
  discipline: string;
  client?: string;
  period?: string;
  cover?: PlaceholderImageSet;
  imageAlt: string;
  userFlowSrc?: string;
  wireframeSrc?: string;
  gallery?: readonly string[];
  caseStudy?: CaseStudy;
}

/** A project shown on the home page: one stop on the walk. */
export interface FeaturedProject {
  slug: string;
  summary: string;
  shot: {
    image: ResponsiveImageSet;
    width: number;
    height: number;
    alt: string;
    /** A browser window gets rounded corners, phones are already cut out. */
    kind: "window" | "phones";
  };
}

export interface SelectedWorkContent {
  heading: string;
  backgroundSrc?: string;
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
  };
  closing: string;
  source: { label: string; href: string };
}

export type PlaygroundExperimentId = "avera" | "kanso" | "forma";

export interface PlaygroundExperiment {
  id: PlaygroundExperimentId;
  frameLabel: string;
  category: string;
  title: string;
  description: string;
  images: readonly string[];
  imageAlt: string;
  aspect: "16/10" | "4/3";
  dimensions: string;
  initialX: number;
  initialY: number;
  width: number;
}

export interface PlaygroundContent {
  heading: string;
  description: string;
  experiments: readonly PlaygroundExperiment[];
}

export type SocialPlatform =
  "linkedin" | "resume" | "dribbble" | "behance" | "instagram" | "github";

export interface SocialLinkItem {
  platform: SocialPlatform;
  label: string;
  href: string;
  iconSrc?: string;
  external?: boolean;
}

export interface ContactContent {
  statusText: string;
  headingLead: string;
  headingMuted: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  emailLabel: string;
  email: string;
  socialLabel: string;
  socialLinks: readonly SocialLinkItem[];
  backToTopLabel: string;
  copyright: string;
  backgroundSrc?: string;
}

export interface ExperienceHighlight {
  label?: string;
  period?: string;
  text: string;
}

export interface WorkExperienceItem {
  id: string;
  step: string;
  shortLabel: string;
  period: string;
  isCurrent?: boolean;
  role: string;
  company: string;
  initial: string;
  summary: string;
  layoutKind: "pillars" | "projects";
  highlights: readonly ExperienceHighlight[];
}

export interface AboutContent {
  statusText: string;
  heading: string;
  leadStart: string;
  leadMuted: string;
  bio: string;
  portraitSrc: string;
  portraitAlt: string;
  thoughts: readonly string[];
  workHeading: string;
  workLead: string;
  experiences: readonly WorkExperienceItem[];
}
