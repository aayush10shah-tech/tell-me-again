// World events and everyday changes, used to offer prompts the person actually lived through.
// Only events with a well-known year are included; prompts are phrased so nobody has to
// have been in a particular country.

export interface LivedEvent { year: number; prompt: string }

export const EVENTS: LivedEvent[] = [
  { year: 1945, prompt: 'Do you remember the end of the Second World War, or how your family talked about it?' },
  { year: 1955, prompt: 'When did your family get its first television, and what did you watch together?' },
  { year: 1957, prompt: 'Do you remember hearing about Sputnik, the first satellite, in 1957?' },
  { year: 1964, prompt: 'What music were young people going crazy for in the mid-1960s?' },
  { year: 1969, prompt: 'Do you remember the Moon landing in July 1969? Where were you when it happened?' },
  { year: 1975, prompt: 'How did people keep in touch with faraway family in the 1970s?' },
  { year: 1981, prompt: 'When did you first use a computer? What did you think of it?' },
  { year: 1989, prompt: 'Do you remember the Berlin Wall coming down in 1989?' },
  { year: 1996, prompt: 'When did you first go on the internet, and what did you do there?' },
  { year: 2001, prompt: 'Do you remember where you were on September 11, 2001?' },
  { year: 2007, prompt: 'When did you get your first mobile phone? Did you like it?' },
  { year: 2008, prompt: 'How did the 2008 recession affect our family?' },
  { year: 2020, prompt: 'What was the COVID-19 pandemic like for you? What did you miss most?' },
];

/** Events the person lived through between roughly age 8 and age 75, closest to their youth first. */
export function eventsFor(birthDecade: number | undefined): LivedEvent[] {
  if (!birthDecade) return [];
  const born = birthDecade + 5; // middle of the decade
  return EVENTS
    .map((e) => ({ e, age: e.year - born }))
    .filter(({ age }) => age >= 8 && age <= 75)
    .sort((a, b) => Math.abs(a.age - 20) - Math.abs(b.age - 20))
    .map(({ e }) => e);
}
