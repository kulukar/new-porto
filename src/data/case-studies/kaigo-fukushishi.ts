import type { CaseStudy } from "@/domain/portfolio";

export const kaigoFukushishiCaseStudy: CaseStudy = {
  role: "UI/UX Designer",
  platform: "Mobile app (iOS)",
  shot: {
    image: { path: "/projects/kaigo-fukushishi/shot", widths: [640, 1080, 1404] },
    width: 1404,
    height: 1070,
    alt: "Kaigo Fukushishi app with the lesson list, home screen, and a quiz question marked right away",
    kind: "phones",
  },
  problem: "An exam in Japanese, for people still learning Japanese",
  context: [
    "Kaigo Fukushishi is Japan's national certification for care workers. This app helps people prepare for it: study the material, practice questions, and sit mock exams.",
    "The content is in Japanese, but many learners are not native speakers. Reading support had to be built into the screens from the start, not added later.",
  ],
  userGoal:
    "Help care workers learn, practice, and improve their skills in a structured and easy-to-follow way.",
  scope: [
    "Home with the upcoming exam schedule and learning progress",
    "Lessons with video and reading material",
    "Glossary, word lists, and flashcards",
    "Practice by exam part, plus short drills by category",
    "Timed mock exam",
    "Study calendar and learning report",
  ],
  decisions: [
    {
      plank: "Reading help",
      title: "Reading support on every word",
      body: "Vocabulary shows furigana, an audio button, and an English translation you can switch on. Learners read the Japanese term and can still check the meaning when they need to.",
      pictures: [
        {
          image: { path: "/projects/kaigo-fukushishi/proof-reading", widths: [640, 1118] },
          width: 1118,
          height: 1100,
          alt: "A term with its reading, audio button, and English translation, next to the word list",
          kind: "cutout",
        },
      ],
    },
    {
      plank: "Got it, not yet",
      title: "Learners mark what they know",
      body: "Word lists and flashcards have two buttons: 覚えた (got it) and まだ (not yet). The count at the top shows what's left, so review time goes to the words that still need it.",
      pictures: [
        {
          image: { path: "/projects/kaigo-fukushishi/proof-marking", widths: [640, 1114] },
          width: 1114,
          height: 1100,
          alt: "Word list and flashcard, both with a got it and a not yet button",
          kind: "cutout",
        },
      ],
    },
    {
      plank: "Like the exam",
      title: "Practice mirrors the real exam",
      body: "Practice is split into Parts A, B, and C, with questions drawn at random from the matching chapters. The mock exam has the full 125 questions and a 120-minute timer, so the real exam doesn't feel new.",
      pictures: [
        {
          image: { path: "/projects/kaigo-fukushishi/proof-exam", widths: [640, 1400] },
          width: 1690,
          height: 1100,
          alt: "Practice by Part A, B, and C, the mock exam card, and a timed question",
          kind: "cutout",
        },
      ],
    },
    {
      plank: "Instant answers",
      title: "Feedback right after each answer",
      body: "Quizzes mark an answer green or red as soon as you pick it, instead of saving everything for a score at the end.",
      pictures: [
        {
          image: { path: "/projects/kaigo-fukushishi/proof-feedback", widths: [640, 1116] },
          width: 1116,
          height: 1100,
          alt: "Two quiz questions, a right answer in green and a wrong one in red",
          kind: "cutout",
        },
      ],
    },
    {
      plank: "Study order",
      title: "Navigation that follows how people study",
      body: "Home, Study, Practice, and Exam sit in the bottom bar in that order: learn the material, practice it, then test yourself. A study calendar shows what you worked on each day, color-coded by activity.",
      pictures: [
        {
          image: { path: "/projects/kaigo-fukushishi/proof-home", widths: [640, 1108] },
          width: 1108,
          height: 1100,
          alt: "Home screen with the bottom bar, next to the study calendar",
          kind: "cutout",
        },
      ],
    },
  ],
  visualSystem: {
    fonts: [{ name: "Inter", usage: "All text, Japanese and Latin" }],
    colors: [
      { name: "Blue", hex: "#2F82E3", usage: "Base: header, buttons, active tab, with a full tint and shade scale" },
      { name: "Dark", hex: "#1F1F1F", usage: "Text" },
      { name: "Red", hex: "#F83121", usage: "Wrong answers and unfinished tasks" },
      { name: "Orange", hex: "#FF9800", usage: "In progress" },
      { name: "Green", hex: "#28AB2E", usage: "Correct answers and finished tasks" },
      { name: "Light blue", hex: "#7099FF", usage: "Calendar and chart accents" },
    ],
  },
  screens: [
    {
      imageSrc: "/projects/kaigo-fukushishi/Galeri1.webp",
      imageAlt: "Kaigo app screens: exam notifications, glossary, term detail with translation, lesson list, video lesson, quiz feedback, and a flashcard",
      title: "Learning, from glossary to quiz",
      body: "Notifications remind learners of upcoming mock exams. The glossary lists terms with furigana, and each term opens with audio, example usage, and an English translation. Lessons are grouped by exam part with a progress bar each. Inside a lesson there's a video with a language picker, the reading, a quiz that marks answers green or red on the spot, and flashcards that flip.",
    },
    {
      imageSrc: "/projects/kaigo-fukushishi/Galeri2.webp",
      imageAlt: "Vocabulary list with got it and not yet buttons, Part A, B, and C practice, practice menu, and a lesson hub",
      title: "Vocabulary and practice",
      body: "The word list shows the meaning, an audio button, and an example you can open, with 覚えた and まだ under each word and a running count at the top. Practice is split by exam part: Part A covers chapters 1 to 6 with 60 questions, Part B chapters 7 to 11 with 45, and Part C chapters 12 and 13 with 20. Short drills cover 13 categories with 10 questions each.",
    },
    {
      imageSrc: "/projects/kaigo-fukushishi/Galeri3.webp",
      imageAlt: "Mock exam card, timed practice question, selected answer state, and the study calendar",
      title: "Mock exams and the study calendar",
      body: "The mock exam card says exactly what to expect: 125 questions, 120 minutes. During practice a timer and a question counter stay at the top, and you can open the full question list to jump around. The study calendar marks each day you studied and lists what you did, colored by activity and tagged as finished or not.",
    },
    {
      imageSrc: "/projects/kaigo-fukushishi/Galeri4.webp",
      imageAlt: "Kaigo style guide with Inter and the blue color scale next to the full set of app screens",
      title: "Style guide and the full set",
      body: "One blue with a full tint and shade scale carries the brand, and red, orange, and green are kept for answer and progress states. The full set adds login with Apple and Google, sign up, the home screen with the next exam, the account page, and a learning report that shows progress per activity and a pass or fail result.",
    },
  ],
  outcome: {
    short: "A design for trainees at Minori, mainly Nagomi.",
    body: "I designed it for trainees at Minori, mainly Nagomi, to make their assessments easier to work through. As far as I know, it stopped at the design stage.",
  },
};
