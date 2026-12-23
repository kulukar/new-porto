/**
 * The splash on Home: the character chases his kite through the places of this
 * site and lands in the hero. Its phase is on <html data-splash>, so globals.css
 * can cover the page before the first paint:
 *
 * wait   the first pictures are on their way
 * chase  he runs, and nothing of the page is in view
 * page   the page slides in, with him in front of it
 * act    the page is in place and works, he is still on stage
 * skip   the visitor cut it short and the chase fades
 * done   the real character has taken over
 */
export type SplashPhase = "wait" | "chase" | "page" | "act" | "skip" | "done";

/** Fires on window when the real character is in view, or no splash will play. */
export const SPLASH_END_EVENT = "hero:splash-end";

/** Nobody waits longer than this for the first pictures. */
export const SPLASH_PATIENCE_MS = 2500;

const PARTS_SRC = "/images/case-study/character-parts.webp";
const PLACES_SRC = "/images/splash/places.webp";
const SEEN_KEY = "hero-splash";

export function getSplashPhase() {
  return document.documentElement.dataset.splash as SplashPhase | undefined;
}

export function setSplashPhase(phase: SplashPhase) {
  const { dataset } = document.documentElement;
  if (dataset.splash !== phase) dataset.splash = phase;
}

/** True until the real character takes over. */
export function isSplashPlaying() {
  const phase = getSplashPhase();
  return phase !== undefined && phase !== "done";
}

/** Gives up before the start, so the page opens the way it does without it. */
export function cancelSplash() {
  delete document.documentElement.dataset.splash;
  window.dispatchEvent(new Event(SPLASH_END_EVENT));
}

export function getSplashPictures() {
  const { dataset } = document.documentElement;
  const mood = dataset.daypart === "night" ? "night" : "day";
  const width = window.matchMedia("(min-width: 640px)").matches ? 1080 : 640;
  return {
    parts: PARTS_SRC,
    places: PLACES_SRC,
    meadow: `/images/work/meadow-${mood}-${width}.webp`,
  };
}

/**
 * Runs before the first paint, after the script that sets the daypart. The
 * splash plays once per visit, and not for someone who comes for a section,
 * comes back, or prefers less motion.
 */
export const splashScript = `(function(){try{var r=document.documentElement,n=performance.getEntriesByType("navigation")[0];if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||n&&n.type==="back_forward"||sessionStorage.getItem("${SEEN_KEY}"))return;sessionStorage.setItem("${SEEN_KEY}","1");r.dataset.splash="wait";["${PARTS_SRC}","${PLACES_SRC}","/images/work/meadow-"+(r.dataset.daypart==="night"?"night":"day")+"-"+(matchMedia("(min-width: 640px)").matches?1080:640)+".webp"].forEach(function(s){new Image().src=s});setTimeout(function(){if(r.dataset.splash==="wait"){delete r.dataset.splash;dispatchEvent(new Event("${SPLASH_END_EVENT}"))}},${SPLASH_PATIENCE_MS})}catch(e){}})()`;
