export const INTRO_TEXT = {
  title: "Which of Santa's AI Reindeer Are You?",
  description: "Find out which of Santa's reindeer matches your AI Coding style!",
  startButton: "Start the Quiz",
  preQuizText: "Answer honestly - the workshop's most advanced matchmaking magic will reveal your true reindeer spirit..."
};

export type ReindeerId =
  | 'DASHER'
  | 'BLITZEN'
  | 'PRANCER'
  | 'DONNER'
  | 'CUPID'
  | 'RUDOLPH'
  | 'VIXEN'
  | 'COMET'
  | 'DANCER';

export interface QuizOption {
  id: string;
  text: string;
  /** Reindeer this answer sounds most like (worth PRIMARY_POINTS). */
  primary: ReindeerId;
  /** Close cousin of the primary (worth SECONDARY_POINTS). */
  secondary: ReindeerId;
  /**
   * Share of takers who pick this option (0-1). Leave unset until real answer
   * data exists; the scoring then assumes every option is equally popular.
   */
  pickRate?: number;
}

export interface QuizQuestion {
  id: number;
  text: string;
  /** Reindeer standing next to the question. Decoration only, each appears once. */
  host: ReindeerId;
  options: QuizOption[];
}

// The grid is balanced on purpose: across the 9 questions every reindeer is the
// primary on exactly 4 options and the secondary on exactly 4, and no question
// offers the same reindeer twice. Each reindeer also sits once behind A, B, C and D,
// so people who tend to tap the first (or last) answer don't all get the same one.
// Keep that true when editing (tests check it), otherwise some reindeer become much
// easier to get than others.
export const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    text: "You have an app idea. You:",
    host: "RUDOLPH",
    options: [
      { id: "A", text: "Vibe-code, tweet progress, ask followers or subscribers what to add next", primary: "DANCER", secondary: "CUPID" },
      { id: "B", text: "Dive into prompting ASAP in your AI tool of choice", primary: "DASHER", secondary: "BLITZEN" },
      { id: "C", text: "Research AI tools, compare LLMs, plan the perfect MVP, then execute flawlessly", primary: "PRANCER", secondary: "RUDOLPH" },
      { id: "D", text: "Make a planning.md file with phases 1-12, iterate systematically, and update after every commit", primary: "DONNER", secondary: "VIXEN" }
    ]
  },
  {
    id: 2,
    text: "All year the lead flipped between Claude and ChatGPT/Codex every couple of months. You:",
    host: "PRANCER",
    options: [
      { id: "A", text: "Posted 'Claude is back' or 'Codex is back' with every release, and meant it every time", primary: "CUPID", secondary: "DANCER" },
      { id: "B", text: "Ran the same evals on every release to see who actually won", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "C", text: "Switched every time the lead flipped. Loyalty is for people who don't ship", primary: "COMET", secondary: "DASHER" },
      { id: "D", text: "Picked the one whose roadmap fits your plans and stopped watching the scoreboard", primary: "VIXEN", secondary: "DONNER" }
    ]
  },
  {
    id: 3,
    text: "You're about to hit your usage limit mid-build. You:",
    host: "DASHER",
    options: [
      { id: "A", text: "Jump to another AI tool and keep going. No time to wait", primary: "COMET", secondary: "DASHER" },
      { id: "B", text: "Already on the top tier, so you buy a second plan and split the work across both", primary: "VIXEN", secondary: "BLITZEN" },
      { id: "C", text: "Wait for the reset. Bathroom, coffee, touch grass", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "D", text: "Scroll X and hang out in the replies until the reset", primary: "CUPID", secondary: "DANCER" }
    ]
  },
  {
    id: 4,
    text: "This year brought a new must-try AI app, feature or AI model every week. Honestly, you:",
    host: "CUPID",
    options: [
      { id: "A", text: "Stay focused on shipping, will try it out when I breathe for air", primary: "DASHER", secondary: "DONNER" },
      { id: "B", text: "Waited for your favorite tech YouTuber's take before forming an opinion", primary: "CUPID", secondary: "RUDOLPH" },
      { id: "C", text: "Tried every single one the day it dropped", primary: "BLITZEN", secondary: "DANCER" },
      { id: "D", text: "Tried one a week and kept only the ones that earned a spot", primary: "COMET", secondary: "PRANCER" }
    ]
  },
  {
    id: 5,
    text: "Personal agents became a thing this year (Grokbot, Muse, ChatGPT Dots, Claude Duet). How's yours going?",
    host: "DONNER",
    options: [
      { id: "A", text: "Tried a few and wasn't feeling it", primary: "PRANCER", secondary: "DASHER" },
      { id: "B", text: "Named, has a personality, and posts from its own account", primary: "DANCER", secondary: "CUPID" },
      { id: "C", text: "Has a job description: inbox at 7, research digest at noon, standup notes at 5", primary: "DONNER", secondary: "VIXEN" },
      { id: "D", text: "Running 24/7, shipping side projects while you sleep", primary: "BLITZEN", secondary: "COMET" }
    ]
  },
  {
    id: 6,
    text: "Your 2026 AI toolkit is:",
    host: "COMET",
    options: [
      { id: "A", text: "Whatever your feed says is best this week", primary: "BLITZEN", secondary: "DANCER" },
      { id: "B", text: "Claude for this, Codex for that, something else for the rest", primary: "COMET", secondary: "DONNER" },
      { id: "C", text: "The best results per dollar. Gotta maximize ROI", primary: "VIXEN", secondary: "DASHER" },
      { id: "D", text: "Open source tools all the way", primary: "RUDOLPH", secondary: "CUPID" }
    ]
  },
  {
    id: 7,
    text: "Early this year everyone wanted a skill for everything. Now people say the models are good enough without them. You:",
    host: "VIXEN",
    options: [
      { id: "A", text: "Built a skill library for your team's processes, and you keep it up to date", primary: "DONNER", secondary: "VIXEN" },
      { id: "B", text: "Deleted most of them. The model does fine without", primary: "PRANCER", secondary: "RUDOLPH" },
      { id: "C", text: "Shared your skill pack and collected everyone else's", primary: "CUPID", secondary: "COMET" },
      { id: "D", text: "Never bothered. Prompt and ship", primary: "DASHER", secondary: "BLITZEN" }
    ]
  },
  {
    id: 8,
    text: "Local models and Mac Studios were everywhere this year. Your setup:",
    host: "DANCER",
    options: [
      { id: "A", text: "A tuned local rig running models you benchmarked and quantized yourself", primary: "RUDOLPH", secondary: "COMET" },
      { id: "B", text: "Local models for private stuff, cloud frontier models for the heavy lifting, costs tracked in a sheet", primary: "DONNER", secondary: "PRANCER" },
      { id: "C", text: "A laptop and a frontier subscription. Hardware is someone else's problem, you ship", primary: "DASHER", secondary: "VIXEN" },
      { id: "D", text: "A Mac Studio stack you posted the unboxing of. Twice", primary: "DANCER", secondary: "BLITZEN" }
    ]
  },
  {
    id: 9,
    text: "You're wrapping up for the day or heading out. Your agents:",
    host: "BLITZEN",
    options: [
      { id: "A", text: "Close the laptop. Tomorrow's plan is written, and the agents start when you do", primary: "VIXEN", secondary: "DONNER" },
      { id: "B", text: "Keep going in the cloud. You kick off three more tasks from your phone on the way out", primary: "BLITZEN", secondary: "COMET" },
      { id: "C", text: "Keep going on your laptop, lid open on the cafe table so everyone can watch it cook", primary: "DANCER", secondary: "CUPID" },
      { id: "D", text: "Stop. Nothing runs while you're not around to check on it", primary: "PRANCER", secondary: "RUDOLPH" }
    ]
  }
];

export interface ReindeerResult {
  id: ReindeerId;
  title: string;
  description: string;
  traits: string[];
  shareText: string;
}

export const RESULTS: Record<ReindeerId, ReindeerResult> = {
  DASHER: {
    id: "DASHER",
    title: "Dasher - The Rapid Prototyper",
    description: "While others are still watching tutorials, you've built three MVPs and a Chrome extension. Your GitHub commit history looks like morse code for 'SLEEP IS OPTIONAL.' You've burned through more AI tokens this week than Santa has cookies on Christmas Eve. The North Pole's fastest coder!",
    traits: ["Lightning-fast builder", "MVP machine", "Speed demon"],
    shareText: "I'm Dasher, the speed demon of AI builders! 🚀 Discover your AI reindeer personality!"
  },
  BLITZEN: {
    id: "BLITZEN",
    title: "Blitzen - The Energetic Innovator",
    description: "More ongoing projects than Santa has elves! Your computer has so many AI tools open that your laptop fans sound like a sleigh taking off. You probably dream in prompts and wake up with three new deployments on Christmas morning. The workshop's energy never stops!",
    traits: ["Multi-project juggler", "Innovation enthusiast", "Endless energy"],
    shareText: "I'm Blitzen, the energetic innovator! ⚡ Discover your AI reindeer personality!"
  },
  PRANCER: {
    id: "PRANCER",
    title: "Prancer - The Polished Professional",
    description: "Your code isn't just clean - it's gift-wrapped perfection! You review AI's code like Santa checking his list: 'Good structure, but needs more error handling.' Your Git commits are written better than most wedding vows, and no bug survives your elegant debugging sessions. The workshop's quality control expert!",
    traits: ["Quality focused", "Detail oriented", "Perfectionist"],
    shareText: "I'm Prancer, the perfectionist of AI builders! ✨ Discover your AI reindeer personality!"
  },
  DONNER: {
    id: "DONNER",
    title: "Donner - The Strategic Leader",
    description: "You treat every side project like Santa's logistics operation. Your architecture diagrams need a zoom-out button. While others are prompting one AI, you've got three agents working in parallel with a fourth checking them twice. Your backup plans have more versions than Santa has gift lists.",
    traits: ["Strategic thinker", "Natural leader", "Master planner"],
    shareText: "I'm Donner, the strategic leader! 🎯 Discover your AI reindeer personality!"
  },
  CUPID: {
    id: "CUPID",
    title: "Cupid - The Community Catalyst",
    description: "Spreading AI knowledge faster than Santa delivers presents! Your tutorials are clearer than official guides, and you're genuinely hyped about everyone's projects. You're hyping up every model release like it's Christmas morning. The community runs on your energy like the workshop runs on holiday magic.",
    traits: ["Community builder", "Helper", "Knowledge sharer"],
    shareText: "I'm Cupid, the community champion! ❤️ Discover your AI reindeer personality!"
  },
  RUDOLPH: {
    id: "RUDOLPH",
    title: "Rudolph - The Problem Solver",
    description: "When AI tools go dark, your debugging nose lights the way! You can spot a bug in AI-generated code from a mile away through a foggy night. You've fixed more 'unexpected token' errors than JavaScript has frameworks. Your debugging skills are so legendary, even the AI asks you for help. The workshop's guiding light!",
    traits: ["Debug expert", "Solution finder", "Path lighter"],
    shareText: "I'm Rudolph, the problem solver! 🔦 Discover your AI reindeer personality!"
  },
  VIXEN: {
    id: "VIXEN",
    title: "Vixen - The Strategic Speedster",
    description: "You're planning Santa's route while delivering presents at the same time! You've got a 12-week roadmap AND shipped three features by breakfast. You move at sleigh speed with GPS precision. The workshop calls you 'the one who plans in flight.'",
    traits: ["Strategic execution", "Fast planner", "Smart shipper"],
    shareText: "I'm Vixen, the strategic speedster! 💫 Discover your AI reindeer personality!"
  },
  COMET: {
    id: "COMET",
    title: "Comet - The Versatile Maven",
    description: "The utility player of Santa's AI sleigh team! You code in more languages than Santa speaks. Building a SaaS? Done. Mobile app? Easy. AI agent? Already shipped. You're so versatile, even the other reindeer ask 'How do you do that?' Your answer: 'Yes.'",
    traits: ["Tool master", "Quick learner", "Adaptable builder"],
    shareText: "I'm Comet, the versatile maven! 🌠 Discover your AI reindeer personality!"
  },
  DANCER: {
    id: "DANCER",
    title: "Dancer - The Social Developer",
    description: "You turn debugging sessions into dance parties! Your IDE has a built-in party mode, and every deploy gets celebrated like Christmas morning. You're building in public, hyping every milestone like Santa announcing the nice list. The workshop runs on your energy and everyone's invited to the holiday party!",
    traits: ["Celebration master", "Team energizer", "Social coder"],
    shareText: "I'm Dancer, the party starter of AI builders! 💃 Discover your AI reindeer personality!"
  }
};

export const QUIZ_CONFIG = {
  totalQuestions: QUESTIONS.length,
  shareBaseUrl: "https://www.aireindeerquiz.com",
  shareHashtag: "AIReindeerQuiz"
};

export const END_TEXT = {
  preResult: "Now for the magic... 🎩✨",
  sharePrompt: "Share your AI reindeer spirit with the world!",
  retakeButton: "Take the Quiz Again",
  footerText: "Remember: Every reindeer has their perfect project - find yours!"
};