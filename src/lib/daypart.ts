export type Daypart = "morning" | "day" | "evening" | "night";

const DAYPART_STARTS: ReadonlyArray<[hour: number, daypart: Daypart]> = [
  [0, "night"],
  [5, "morning"],
  [10, "day"],
  [16, "evening"],
  [19, "night"],
];

export function getDaypart(hour: number): Daypart {
  let current: Daypart = "night";
  for (const [start, daypart] of DAYPART_STARTS) {
    if (hour >= start) current = daypart;
  }
  return current;
}

export const daypartScript = `(function(){var h=new Date().getHours(),d="night";${JSON.stringify(
  DAYPART_STARTS,
)}.forEach(function(s){if(h>=s[0])d=s[1]});document.documentElement.dataset.daypart=d})()`;
