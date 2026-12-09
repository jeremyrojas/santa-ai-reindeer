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
  options: QuizOption[];
}

// The grid is balanced on purpose: across the 9 questions every reindeer is the
// primary on exactly 4 options and the secondary on exactly 4, and no question
// offers the same reindeer twice. Keep that true when editing (a test checks it),
// otherwise some reindeer become much easier to get than others.
export const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    text: "You have a new app idea. Your first move:",
    options: [
      { id: "A", text: "Prompt first, think later. There's a working demo before the cocoa cools", primary: "DASHER", secondary: "BLITZEN" },
      { id: "B", text: "Write the spec and the phases, then hand the agents a proper plan", primary: "DONNER", secondary: "PRANCER" },
      { id: "C", text: "Post the idea and let your followers vote on the features", primary: "DANCER", secondary: "CUPID" },
      { id: "D", text: "Sketch a rough plan while the first agent is already scaffolding", primary: "VIXEN", secondary: "COMET" }
    ]
  },
  {
    id: 2,
    text: "Your coding agent is deep in a long task. You're:",
    options: [
      { id: "A", text: "Reading every diff as it lands and checking it against the plan", primary: "PRANCER", secondary: "DONNER" },
      { id: "B", text: "Running the same task in another tool to see which does it better", primary: "COMET", secondary: "VIXEN" },
      { id: "C", text: "Spinning up three more agents on three other ideas", primary: "BLITZEN", secondary: "DASHER" },
      { id: "D", text: "In the group chat helping someone untangle their setup", primary: "CUPID", secondary: "RUDOLPH" }
    ]
  },
  {
    id: 3,
    text: "How long is the leash on your agents?",
    options: [
      { id: "A", text: "I watch the logs and step in the second it drifts off course", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "B", text: "Depends on the job: auto mode for small stuff, plan mode for the big things", primary: "VIXEN", secondary: "COMET" },
      { id: "C", text: "Rules file and guardrails first, then the whole fleet runs on its own", primary: "DONNER", secondary: "BLITZEN" },
      { id: "D", text: "What leash? Full send, and I'm posting the chaos", primary: "DASHER", secondary: "DANCER" }
    ]
  },
  {
    id: 4,
    text: "Another 'best model ever' just dropped. You:",
    options: [
      { id: "A", text: "Post your hot take within the hour. It's a GAMECHANGER (again)", primary: "DANCER", secondary: "DASHER" },
      { id: "B", text: "Write the 'what actually changed' breakdown so nobody else has to", primary: "CUPID", secondary: "DONNER" },
      { id: "C", text: "Add it to the rotation tonight, next to the five you already use", primary: "COMET", secondary: "BLITZEN" },
      { id: "D", text: "Trust nothing until it passes your own evals on your own bugs", primary: "PRANCER", secondary: "RUDOLPH" }
    ]
  },
  {
    id: 5,
    text: "It's 2am and an agent just broke production. You:",
    options: [
      { id: "A", text: "Launch three agents with three different fixes and keep whichever passes", primary: "BLITZEN", secondary: "COMET" },
      { id: "B", text: "Ask the community if anyone has hit this, then write up the fix for the next person", primary: "CUPID", secondary: "DANCER" },
      { id: "C", text: "Read the stack trace yourself and don't sleep until you find the root cause", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "D", text: "Roll back, patch, redeploy. Ten minutes, then on to the next thing", primary: "DASHER", secondary: "VIXEN" }
    ]
  },
  {
    id: 6,
    text: "Your AI toolbox looks like:",
    options: [
      { id: "A", text: "An orchestrator with sub-agents, each with a role, documented so the team can run it", primary: "DONNER", secondary: "CUPID" },
      { id: "B", text: "Everything open at once. Your laptop fans sound like a sleigh taking off", primary: "BLITZEN", secondary: "DANCER" },
      { id: "C", text: "One trusted setup you've tuned for months and know inside out", primary: "PRANCER", secondary: "RUDOLPH" },
      { id: "D", text: "A different tool for every job: one plans, one builds, one reviews", primary: "COMET", secondary: "VIXEN" }
    ]
  },
  {
    id: 7,
    text: "Launch day! You're:",
    options: [
      { id: "A", text: "Soft launching, watching the numbers, then going big", primary: "VIXEN", secondary: "DONNER" },
      { id: "B", text: "Glued to the error logs, hotfixing before anyone notices", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "C", text: "Already building v2. It shipped an hour ago", primary: "DASHER", secondary: "BLITZEN" },
      { id: "D", text: "Throwing the launch party: live demo, shoutouts, everyone's invited", primary: "DANCER", secondary: "CUPID" }
    ]
  },
  {
    id: 8,
    text: "Your personal AI agent spends most of its day:",
    options: [
      { id: "A", text: "Doing a bit of everything: booking flights, fixing scripts, ordering reindeer feed", primary: "COMET", secondary: "RUDOLPH" },
      { id: "B", text: "Running your calendar, inbox and weekly plan like a chief of staff", primary: "DONNER", secondary: "VIXEN" },
      { id: "C", text: "Answering questions and drafting tutorials for your community", primary: "CUPID", secondary: "DANCER" },
      { id: "D", text: "Kicking off new side projects while you sleep", primary: "BLITZEN", secondary: "DASHER" }
    ]
  },
  {
    id: 9,
    text: "The other builders come to you for:",
    options: [
      { id: "A", text: "The review that makes it clean enough to gift-wrap", primary: "PRANCER", secondary: "DONNER" },
      { id: "B", text: "Knowing what to build next, and already having it half done", primary: "VIXEN", secondary: "DASHER" },
      { id: "C", text: "Finding the bug nobody else can, in whatever stack it's hiding", primary: "RUDOLPH", secondary: "COMET" },
      { id: "D", text: "The hype. You make every ship feel like Christmas morning", primary: "DANCER", secondary: "CUPID" }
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
  showProgressBar: true,
  showQuestionNumber: true,
  allowBack: false,
  shareBaseUrl: "https://www.aireindeerquiz.com",
  shareHashtag: "AIReindeerQuiz"
};

export const END_TEXT = {
  preResult: "Now for the magic... 🎩✨",
  sharePrompt: "Share your AI reindeer spirit with the world!",
  retakeButton: "Take the Quiz Again",
  footerText: "Remember: Every reindeer has their perfect project - find yours!"
};