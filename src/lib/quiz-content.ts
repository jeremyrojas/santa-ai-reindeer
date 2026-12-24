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
    text: "An app idea just came down the chimney. You:",
    host: "RUDOLPH",
    options: [
      { id: "A", text: "Check it twice. Research the market and the business potential before building anything", primary: "PRANCER", secondary: "RUDOLPH" },
      { id: "B", text: "Dash straight into prompting and never look back", primary: "DASHER", secondary: "VIXEN" },
      { id: "C", text: "Tease it on social first. If it gets more buzz than Mariah Carey in December, you build it", primary: "DANCER", secondary: "CUPID" },
      { id: "D", text: "The MVP's already out of the oven, and your other agents are baking the next ideas", primary: "DONNER", secondary: "BLITZEN" }
    ]
  },
  {
    id: 2,
    text: "All year the lead flipped between Claude and ChatGPT/Codex every couple of months. You:",
    host: "PRANCER",
    options: [
      { id: "A", text: "Posted 'Claude is back' or 'Codex is back' with every release, and meant it every time", primary: "DANCER", secondary: "CUPID" },
      { id: "B", text: "Ran the same evals on every release to see who actually won", primary: "RUDOLPH", secondary: "PRANCER" },
      { id: "C", text: "Switched every time the lead flipped. Loyalty is for people who don't ship", primary: "COMET", secondary: "DASHER" },
      { id: "D", text: "Stuck with one most of the time. Its vibes melt your heart like marshmallows in hot cocoa", primary: "VIXEN", secondary: "DONNER" }
    ]
  },
  {
    id: 3,
    text: "You're about to hit your usage limit mid-build. You:",
    host: "DASHER",
    options: [
      { id: "A", text: "Already on the top tier, so you buy a second plan and split the work across both", primary: "VIXEN", secondary: "BLITZEN" },
      { id: "B", text: "Jump to another AI tool and keep going. No time to wait", primary: "COMET", secondary: "DASHER" },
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
      { id: "A", text: "Has a job description: inbox at 7, research digest at noon, standup notes at 5", primary: "DONNER", secondary: "VIXEN" },
      { id: "B", text: "Tried a few and wasn't feeling it", primary: "PRANCER", secondary: "DASHER" },
      { id: "C", text: "Named, knows you better than you know yourself, and texts you more than your partner does", primary: "CUPID", secondary: "DANCER" },
      { id: "D", text: "Running 24/7, shipping side projects while you sleep", primary: "BLITZEN", secondary: "COMET" }
    ]
  },
  {
    id: 6,
    text: "Your 2026 AI toolkit is:",
    host: "COMET",
    options: [
      { id: "A", text: "Claude for this, Codex for that, something else for the rest", primary: "COMET", secondary: "DONNER" },
      { id: "B", text: "Whatever your feed says is best this week", primary: "BLITZEN", secondary: "DANCER" },
      { id: "C", text: "The best results per dollar. Gotta maximize ROI", primary: "VIXEN", secondary: "DASHER" },
      { id: "D", text: "Open source tools all the way", primary: "RUDOLPH", secondary: "CUPID" }
    ]
  },
  {
    id: 7,
    text: "Early this year everyone wanted a skill for everything. Now people say the models are good enough without them. You:",
    host: "VIXEN",
    options: [
      { id: "A", text: "Shared your skill pack and collected everyone else's", primary: "CUPID", secondary: "COMET" },
      { id: "B", text: "Built a skill library for your team's processes, and you keep it up to date", primary: "DONNER", secondary: "VIXEN" },
      { id: "C", text: "Never bothered. Prompt and ship", primary: "DASHER", secondary: "BLITZEN" },
      { id: "D", text: "Deleted most of them. The model does fine without", primary: "PRANCER", secondary: "RUDOLPH" }
    ]
  },
  {
    id: 8,
    text: "Local models and Mac Studios were everywhere this year. Your setup:",
    host: "DANCER",
    options: [
      { id: "A", text: "A tuned local rig running models you benchmarked and quantized yourself", primary: "RUDOLPH", secondary: "COMET" },
      { id: "B", text: "A Mac Studio stack for testing new models live on stream. Yes, you had early access", primary: "DANCER", secondary: "BLITZEN" },
      { id: "C", text: "Local models for private stuff, cloud frontier models for the heavy lifting, costs tracked in a sheet", primary: "DONNER", secondary: "PRANCER" },
      { id: "D", text: "A laptop and a frontier subscription. Hardware is someone else's problem, you ship", primary: "DASHER", secondary: "VIXEN" }
    ]
  },
  {
    id: 9,
    text: "You're wrapping up for the day or heading out. Your agents:",
    host: "BLITZEN",
    options: [
      { id: "A", text: "Keep going in the cloud. You kick off three more tasks from your phone on the way out", primary: "BLITZEN", secondary: "COMET" },
      { id: "B", text: "Close the laptop. Tomorrow's plan is written, and the agents start when you do", primary: "VIXEN", secondary: "DONNER" },
      { id: "C", text: "Stop. Nothing runs while you're not around to check on it", primary: "PRANCER", secondary: "RUDOLPH" },
      { id: "D", text: "Keep going on your laptop, lid open on the cafe table so everyone can watch it cook", primary: "DANCER", secondary: "CUPID" }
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
    description: "On your mark, get set, you already shipped. You prompt first, ask questions never, and your planning phase is cracking your knuckles. Fancy setup? Snow thanks. You go dashing through the code in a one-laptop open sleigh, bugs laughing all the way. Santa needs a whole year to get ready for one night. You'd have it live by lunch.",
    traits: ["Lightning-fast builder", "MVP machine", "Speed demon"],
    shareText: "I'm Dasher, the speed demon of AI builders! 🚀 Discover your AI reindeer personality!"
  },
  BLITZEN: {
    id: "BLITZEN",
    title: "Blitzen - The Energetic Innovator",
    description: "A new model drops and you're under the tree in your pajamas, ripping off the wrapping paper. Your agents work all night, every night, and never ask for a cookie break. The elves say you're making them look bad, and they've called their union. 'Twas the night before Christmas, and not a creature was stirring, except your 14 sub-agents.",
    traits: ["Multi-project juggler", "Innovation enthusiast", "Endless energy"],
    shareText: "I'm Blitzen, the energetic innovator! ⚡ Discover your AI reindeer personality!"
  },
  PRANCER: {
    id: "PRANCER",
    title: "Prancer - The Polished Professional",
    description: "You wrap presents with a ruler, and your code has the same crisp corners. AI says the code is \"production-ready,\" and you reach for your reading glasses. You tried the agent everyone raved about and returned it with the gift receipt. No two snowflakes are alike, and you've filed a bug about it.",
    traits: ["Quality focused", "Detail oriented", "Perfectionist"],
    shareText: "I'm Prancer, the perfectionist of AI builders! ✨ Discover your AI reindeer personality!"
  },
  DONNER: {
    id: "DONNER",
    title: "Donner - The Strategic Leader",
    description: "Everyone else says \"just prompt it.\" You say \"let's start with a plan,\" and the plan has 12 phases. You've got one agent writing the code, one reviewing it, and one keeping an eye on the other two. Your planning doc is longer than Santa's list, and you've checked it way more than twice. You finished your Christmas shopping in October, and yes, there was a doc for that too.",
    traits: ["Strategic thinker", "Natural leader", "Master planner"],
    shareText: "I'm Donner, the strategic leader! 🎯 Discover your AI reindeer personality!"
  },
  CUPID: {
    id: "CUPID",
    title: "Cupid - The Community Catalyst",
    description: "You fall for a new model every month, and this time it's serious. The group chat knows. The timeline knows. Your barista knows. You trade skills like Christmas cookies, and you're always in the replies. You love setting people up with their perfect AI tool, and you cry \"this changes everything!\" at every launch.",
    traits: ["Community builder", "Helper", "Knowledge sharer"],
    shareText: "I'm Cupid, the community champion! ❤️ Discover your AI reindeer personality!"
  },
  RUDOLPH: {
    id: "RUDOLPH",
    title: "Rudolph - The Problem Solver",
    description: "Everyone's fighting over which model is best, and you're in the garage, nose glowing, running your own tests. You like your tools open source, and you can spot a bug through a blizzard. They used to laugh and call you names for reading the error logs for fun. Now it's 2am, the site is down, and guess whose nose they're calling.",
    traits: ["Debug expert", "Solution finder", "Path lighter"],
    shareText: "I'm Rudolph, the problem solver! 🔦 Discover your AI reindeer personality!"
  },
  VIXEN: {
    id: "VIXEN",
    title: "Vixen - The Strategic Speedster",
    description: "Sly, fast and suspiciously well rested. You pay for two AI plans and tell everyone it's still cheaper than hiring an elf. The others chase every shiny new ornament. You picked your tree in January. Tomorrow's planned, the laptop's shut, and you're by the fire with a cocoa you expensed.",
    traits: ["Strategic execution", "Fast planner", "Smart shipper"],
    shareText: "I'm Vixen, the strategic speedster! 💫 Discover your AI reindeer personality!"
  },
  COMET: {
    id: "COMET",
    title: "Comet - The Versatile Maven",
    description: "Claude on Monday, Codex on Tuesday, and by Wednesday you've got them all open at once. You treat AI tools like a cookie tray: one of each, no regrets. When Claude hits its usage limit, you switch to Codex, and vice versa. Some call it commitment issues. You call it multi-model.",
    traits: ["Tool master", "Quick learner", "Adaptable builder"],
    shareText: "I'm Comet, the versatile maven! 🌠 Discover your AI reindeer personality!"
  },
  DANCER: {
    id: "DANCER",
    title: "Dancer - The Social Developer",
    description: "You vibe coded the app in an hour and spent all weekend on the launch video. Your livestreams are poppin', and the chat moves faster than Santa's sleigh. You had early access to the new model, and you'll mention it before anyone asks. A day after it drops, you're polling your followers: \"How do we feel about this model launch?\" You already posted your review, and you wore a Santa hat for it.",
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