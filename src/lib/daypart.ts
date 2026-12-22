export type Daypart = "morning" | "night";

const DAYPART_STARTS: ReadonlyArray<[hour: number, daypart: Daypart]> = [
  [0, "night"],
  [5, "morning"],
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
    return choice === "morning" || choice === "night" ? choice : null;
  } catch {
    return null;
  }
}

export function syncDaypart() {
  document.documentElement.dataset.daypart =
    readChoice() ?? getClockDaypart(new Date().getHours());
}

export function toggleDaypart() {
  const { dataset } = document.documentElement;
  const next: Daypart = dataset.daypart === "night" ? "morning" : "night";
  dataset.daypart = next;
  try {
    sessionStorage.setItem(CHOICE_KEY, next);
  } catch {
    // Storage can be blocked. The pick then lasts until the next clock check.
  }
}

export const daypartScript = `(function(){var h=new Date().getHours(),d="night",c;${JSON.stringify(
  DAYPART_STARTS,
)}.forEach(function(s){if(h>=s[0])d=s[1]});try{c=sessionStorage.getItem("${CHOICE_KEY}")}catch(e){}if(c==="morning"||c==="night")d=c;document.documentElement.dataset.daypart=d})()`;
