export type Daypart = "day" | "night";

const DAYPART_STARTS: ReadonlyArray<[hour: number, daypart: Daypart]> = [
  [0, "night"],
  [5, "day"],
  [19, "night"],
];

/** The visitor's own pick wins over the clock until the tab is closed. */
const CHOICE_KEY = "hero-daypart";

function getClockDaypart(hour: number): Daypart {
  let current: Daypart = "night";
  for (const [start, daypart] of DAYPART_STARTS) {
    if (hour >= start) current = daypart;
  }
  return current;
}

function readChoice(): Daypart | null {
  try {
    const choice = sessionStorage.getItem(CHOICE_KEY);
    return choice === "day" || choice === "night" ? choice : null;
  } catch {
    return null;
  }
}

export function syncDaypart() {
  document.documentElement.dataset.daypart =
    readChoice() ?? getClockDaypart(new Date().getHours());
}

/** Fires on window when the visitor picks a mood, not when the clock does. */
export const DAYPART_PICK_EVENT = "hero:daypart-pick";

export function toggleDaypart() {
  const { dataset } = document.documentElement;
  const next: Daypart = dataset.daypart === "night" ? "day" : "night";
  dataset.daypart = next;
  try {
    sessionStorage.setItem(CHOICE_KEY, next);
  } catch {
    // Storage can be blocked. The pick then lasts until the next clock check.
  }
  window.dispatchEvent(
    new CustomEvent<Daypart>(DAYPART_PICK_EVENT, { detail: next }),
  );
}

export const daypartScript = `(function(){var h=new Date().getHours(),d="night",c;${JSON.stringify(
  DAYPART_STARTS,
)}.forEach(function(s){if(h>=s[0])d=s[1]});try{c=sessionStorage.getItem("${CHOICE_KEY}")}catch(e){}if(c==="day"||c==="night")d=c;document.documentElement.dataset.daypart=d})()`;
