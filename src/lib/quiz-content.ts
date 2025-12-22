export const INTRO_TEXT = {
  title: "Which of Santa's AI Reindeer Are You?",
  description: "Find out which of Santa's reindeer matches your AI Coding style!",
  startButton: "Start the Quiz",
  preQuizText: "Answer honestly - the workshop's most advanced matchmaking magic will reveal your true reindeer spirit..."
};

export const QUESTIONS = [
  {
    id: 1,
    text: "You have an app idea. You:",
    options: [
      { id: "A", text: "Dive into prompting ASAP in your AI tool of choice" },
      { id: "B", text: "Research AI tools, compare LLMs, plan the perfect MVP, then execute flawlessly" },
      { id: "C", text: "Vibe-code, tweet progress, ask followers or subscribers what to add next" },
      { id: "D", text: "Make a planning.md file with phases 1-12, iterate systematically, and update after every commit" }
    ]
  },
  {
    id: 4,
    text: "Your ideal AI coding session is:",
    options: [
      { id: "A", text: "Speed run: coffee in, code out, always be shippin'" },
      { id: "B", text: "Methodical: precise prompts, review every line of code" },
      { id: "C", text: "Fun: coding music, letting the ai vibes take you away" },
      { id: "D", text: "Structured: clear plan, execute systematically" }
    ]
  },
  {
    id: 3,
    text: "Your AI agent is building your app. You're:",
    options: [
      { id: "A", text: "Firing up another agent to code something else" },
      { id: "B", text: "Watching it work, ready to catch any mistakes" },
      { id: "C", text: "Tweeting/streaming the build: 'AI is cooking rn 👀'" },
      { id: "D", text: "Outlining the architecture for Phase 2" }
    ]
  },
  {
    id: 2,
    text: "The latest and greatest AI model just dropped. You:",
    options: [
      { id: "A", text: "Had early access and/or have already started building with it 😎" },
      { id: "B", text: "Read the benchmarks, compare specs, run your own evals" },
      { id: "C", text: "Check X: 'Is this actually better or just hype?'" },
      { id: "D", text: "Test it against your current model, compare outputs, switch only if it's actually better" }
    ]
  },
  {
    id: 5,
    text: "When building with AI, you use:",
    options: [
      { id: "A", text: "Different models for different tasks - certain models for planning, for execution, and for reviewing" },
      { id: "B", text: "One model for everything, that one who's never let you down" },
      { id: "C", text: "Whatever model your X feed says is best right now" },
      { id: "D", text: "The best model that balances performance and cost - gotta maximize ROI" }
    ]
  },
  {
    id: 6,
    text: "Your AI project is ready. Launch strategy:",
    options: [
      { id: "A", text: "'Introducing...' tweet with demo video, ship it NOW" },
      { id: "B", text: "Perfect the landing page, SEO optimize, email capture strategy in place, then announce" },
      { id: "C", text: "Reply to every AI thread: 'I built something for this!' (spam all communities)" },
      { id: "D", text: "Tease it all week: 'Cooking something 👀', 'Soon™️', 'Guess what's dropping Friday?'" }
    ]
  },
  {
    id: 7,
    text: "How do you feel about the pace of AI development?",
    options: [
      { id: "A", text: "FASTER! I feed on chaos and new releases! 🔥" },
      { id: "B", text: "Chillll: Slow down and fix your bugs first! 🐛" },
      { id: "C", text: "Every model gets a 'GAMECHANGER' tweet (I mean it every time) 😅" },
      { id: "D", text: "Enjoying the ride: cheaper models, smarter AI, more building 🚀" }
    ]
  }
];

export const RESULTS = {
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
  totalQuestions: 7,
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