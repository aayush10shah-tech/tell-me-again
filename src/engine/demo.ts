// A fully fictional demo interview. "Grandpa Teo" is not a real person; his answers were
// written for this project and voiced with an open-source text-to-speech model (Piper).
// Each question below is one the engine itself suggests after the previous answer
// (tests/demo.test.ts checks that), so the demo shows the real follow-up logic.
import type { Profile } from './engine';

export const DEMO_PROFILE: Profile = { name: 'Grandpa Teo', relation: 'grandfather', birthDecade: 1940, hometown: 'Lisbon', interviewer: 'Maya' };

export interface DemoTurn { question: string; themeId: string; audio: string; script: string }

export const DEMO_TURNS: DemoTurn[] = [
  {
    question: 'What was Lisbon like when you were growing up?', themeId: 'home', audio: 'demo/teo-1.mp3',
    script: 'Lisbon was loud and beautiful. We lived near the harbour, and every morning the boats came in and the women sold sardines from big baskets. My father was a fisherman. I was always a little scared of the sea in winter, when the waves were taller than our house. We did not have much money, but the whole street ate together on Sundays.',
  },
  {
    question: 'What was your father like? What did he teach you?', themeId: 'family', audio: 'demo/teo-2.mp3',
    script: 'My father, Antonio, was quiet but very strong. He taught me to fix the nets and to read the sky before a storm. In 1966 he told me there was no future for me on the boats. So I left Lisbon on a ship, and I came to a city called Fall River, where my uncle worked in a textile mill.',
  },
  {
    question: 'What surprised you most when you first arrived in Fall River?', themeId: 'journeys', audio: 'demo/teo-3.mp3',
    script: 'Oh, the cold! I had never seen snow in my life. I worked nights in the mill with my uncle, and I could not speak English, so I felt very lonely. But on Saturdays there was a dance at the Portuguese club, and that is where I met your grandmother, Lucia. She laughed at my terrible dancing.',
  },
  {
    question: 'What was Lucia like? Tell me a story about Lucia.', themeId: 'love', audio: 'demo/teo-4.mp3',
    script: 'Lucia was the bravest person I ever knew. She worked all day, she raised three children, and she still made soup for every neighbour who was sick. I learned more from her than from anyone. If you remember one thing from me, remember her kindness. Be kind first, and the rest will come.',
  },
];
