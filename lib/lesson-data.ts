export type DailyLesson = {
  id: string;
  day: number;
  title: string;
  level: string;
  duration: string;
  script: string;
  questions: [string, string];
  keyPhrases: string[];
  naturalAnswer: string;
};

export const LESSONS: DailyLesson[] = [
  {
    id: "running-late-for-work",
    day: 1,
    title: "Running late for work",
    level: "A2 · Everyday life",
    duration: "0:42",
    script: "This morning, I planned to leave home early, but I ended up running late because I couldn’t find my keys. When I finally got out the door, traffic was heavier than usual, so I arrived at work a bit stressed but still on time.",
    questions: ["What was the main reason he was almost late?", "What was the final result?"],
    keyPhrases: ["keys", "traffic", "on time", "late"],
    naturalAnswer: "He couldn’t find his keys, and traffic was heavier than usual, but he still arrived on time.",
  },
  {
    id: "coffee-shop-order",
    day: 2,
    title: "A coffee shop order",
    level: "A2 · At a café",
    duration: "0:38",
    script: "I stopped by the coffee shop before class and ordered a small iced latte. The barista said they were out of oat milk, so I chose regular milk instead. It was ready quickly, and I grabbed a blueberry muffin for the walk to campus.",
    questions: ["What did the speaker order to drink?", "Why did the speaker choose regular milk?"],
    keyPhrases: ["iced latte", "oat milk", "regular milk", "muffin"],
    naturalAnswer: "She ordered a small iced latte with regular milk because the shop was out of oat milk.",
  },
  {
    id: "weekend-hike",
    day: 3,
    title: "Planning a weekend hike",
    level: "A2 · Making plans",
    duration: "0:45",
    script: "A few friends and I are planning to hike this Saturday. We wanted to start at eight, but the weather report says it might rain in the morning. We’ll meet at ten instead and bring rain jackets, just in case.",
    questions: ["When will they meet?", "What will they bring?"],
    keyPhrases: ["Saturday", "ten", "rain", "jackets"],
    naturalAnswer: "They will meet at ten on Saturday and bring rain jackets because it might rain.",
  },
  {
    id: "grocery-list",
    day: 4,
    title: "The grocery list",
    level: "A2 · Around the house",
    duration: "0:40",
    script: "Before heading home, I checked the grocery list on my phone. We needed eggs, rice, and vegetables, but we still had plenty of bread. I also picked up some oranges because my roommate wanted to make fresh juice.",
    questions: ["Which food did they already have?", "Why did the speaker buy oranges?"],
    keyPhrases: ["bread", "oranges", "fresh juice", "roommate"],
    naturalAnswer: "They already had bread, and the speaker bought oranges for their roommate’s fresh juice.",
  },
  {
    id: "lost-package",
    day: 5,
    title: "A missing package",
    level: "B1 · Everyday problems",
    duration: "0:47",
    script: "My delivery notice said the package was at my front door, but I couldn’t find it anywhere. I checked with my neighbor, and she had accepted it for me while I was at work. I thanked her and picked it up after dinner.",
    questions: ["Where was the package?", "When did the speaker pick it up?"],
    keyPhrases: ["neighbor", "accepted", "at work", "after dinner"],
    naturalAnswer: "The neighbor accepted the package while the speaker was at work, and they picked it up after dinner.",
  },
  {
    id: "doctor-appointment",
    day: 6,
    title: "Changing an appointment",
    level: "B1 · Making a call",
    duration: "0:43",
    script: "I called the clinic to move my appointment to next week. The receptionist offered Tuesday morning or Wednesday afternoon. I chose Wednesday because I have a meeting on Tuesday, and she sent me a confirmation email.",
    questions: ["Why did the speaker change the appointment?", "Which new time did they choose?"],
    keyPhrases: ["clinic", "next week", "Wednesday", "meeting"],
    naturalAnswer: "The speaker changed the appointment because of a Tuesday meeting and chose Wednesday afternoon.",
  },
  {
    id: "movie-night",
    day: 7,
    title: "Choosing a movie",
    level: "B1 · Social plans",
    duration: "0:41",
    script: "My sister and I wanted to watch a movie tonight, but we couldn’t agree on a genre. She wanted a comedy, while I preferred a mystery. We finally found a mystery with funny characters, so we both got what we wanted.",
    questions: ["What kind of movie did the sister want?", "How did they solve the disagreement?"],
    keyPhrases: ["comedy", "mystery", "funny characters", "both"],
    naturalAnswer: "She wanted a comedy, so they chose a mystery that also had funny characters.",
  },
];

const PROGRAM_START = new Date(2026, 8, 25);

export function getDailyLesson(date = new Date()) {
  const calendarDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDistance = Math.floor((calendarDate.getTime() - PROGRAM_START.getTime()) / 86_400_000);
  const lessonIndex = ((dayDistance % LESSONS.length) + LESSONS.length) % LESSONS.length;
  return LESSONS[lessonIndex];
}
