# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Santa's AI Reindeer Quiz - An interactive personality quiz that matches users with one of Santa's 8 AI reindeer based on their coding and building style. Built with Next.js, TypeScript, and Tailwind CSS with a festive winter/Christmas theme.

## Commands

### Development
```bash
npm run dev          # Start development server at localhost:3000
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run mascots      # Re-render mascot stills from the 3D scene (needs Playwright)
```

### Testing
```bash
npm test             # Run all tests with Jest
npm run test:watch   # Run tests in watch mode
```

Tests are located in `src/lib/__tests__/` and use the pattern `*.test.ts`.

## Architecture

### Core Components

**Quiz State Management** (`src/app/page.tsx`)
- Main page component manages all quiz state (started, currentQuestion, answers, result)
- Handles quiz flow: start → questions → result calculation → result display
- Screens are `StartScreen`, `QuestionScreen` and `ResultCard` in `src/components/`; `LightString` is the string of lights that shows progress
- Client-side only (`'use client'` directive)

**Scoring System** (`src/lib/scoring-system.ts`)
- Points grid: every answer option names a `primary` reindeer (3 points) and a `secondary` reindeer (1 point); the highest total wins
- `rankReindeer()` returns all reindeer best match first (the second entry is the runner-up shown on the result card); `calculateResult()` returns the winner
- Ties go to the reindeer whose primary answer was picked most recently
- Scores are compared against a per-reindeer baseline (the score an average quiz taker would get), so reindeer with more answers in the grid don't dominate. Optional `pickRate` values on options make it account for popular answers too

**Content Management** (`src/lib/quiz-content.ts`)
- Single source of truth for all quiz content: questions, results, config
- 8 questions with 4 options each (A, B, C, D); each option carries its `primary` and `secondary` reindeer
- The grid is balanced: every reindeer is primary on 3 or 4 options, and no question offers a reindeer twice
- 9 reindeer personalities with descriptions and share text
- Quiz configuration (URLs, hashtags, progress settings)

**Quiz Analytics** (`src/lib/quiz-analytics.ts`, `supabase/`)
- Sends anonymous events (view, start, answer, finish, share, retake) to the `quiz-stats` Supabase edge function, which saves them in the `quiz.events` table. No names, emails or IP addresses
- Answers are saved with their full wording, because questions, letters and answers change often
- The function only accepts events from the live domain, so previews and localhost save nothing
- `/stats` (`StatsDashboard`) shows the numbers to anyone with the private link; the database keeps only a hash of its key
- `/api/keep-awake` runs daily from `vercel.json` so Supabase doesn't pause the free project between Christmases

**Result Display** (`src/components/ResultCard.tsx`)
- Shows matched reindeer with description and traits, using `ReindeerProfile`; the runner-up tag links to that reindeer's page
- Handles social sharing: Twitter/X, Facebook, WhatsApp, copy-to-clipboard
- Modal for share options

**Meeting the Reindeer** (`src/app/reindeer/page.tsx`, `src/app/result/[reindeer]/page.tsx`)
- `/reindeer` shows all nine as stills, because nine live 3D scenes would be too heavy for a phone
- `/result/<name>` is both the shared link and the page for browsing. It says "Meet Dancer", or "You're Dancer" if that is the visitor's own result
- `src/lib/saved-result.ts` keeps the visitor's result in `sessionStorage`, so going back to `/` shows it again. "Take the Quiz Again" clears it

**3D Mascots** (`src/lib/mascots/`, `src/components/Mascot.tsx`)
- Santa and the reindeer are built in code with Three.js: puffy 3D bodies with flat artwork painted on the surface
- `reindeer.ts` has one spec per reindeer (body shape, colors, face, antlers, props, trick); `santa.ts` is Santa; `stage.ts` owns lights, camera and the loop
- Three.js loads lazily. A still poster shows first, and stays for reduced motion or missing WebGL
- Run `npm run mascots` after any visual change or a change to reindeer titles and traits, so posters, portraits, share cards and icons match

### Data Flow

1. User answers questions → answers stored as `Record<number, string>` (questionId → answerId)
2. After final question → `rankReindeer(answers)` totals the points and returns the winner and runner-up
3. Result displayed with sharing options

### Key Design Patterns

**Balanced Grid**: Result spread comes from the data, not from special-case logic. The 32 options (8 questions x 4) don't divide evenly by 9 reindeer, so each is primary on 3 or 4 and the scoring baseline makes up the difference. Letters carry no meaning: which reindeer sits behind option A changes every question. No reindeer is primary behind the same letter twice, so a habit of tapping the first answer doesn't favour anyone.

**Static Generation**: All quiz content is static TypeScript objects, making the app fast and easily deployable. The only backend is the anonymous stats, and the quiz works the same without it.

## Design Guidelines

Keep the festive, holiday/winter/Christmas/Santa theme consistent:
- Dark pine background, Christmas lights, gold highlights and colorful 3D characters
- Reference: https://santatracker.google.com/
- Typeform-inspired UI/UX for quiz interaction
- Mobile-responsive design is critical

**See UI-THEME.md for complete design system**: colors, typography, components, animations, and usage patterns.

## Testing

`src/lib/__tests__/scoring-system.test.ts` checks that the grid is balanced, that every reindeer is reachable, and simulates every possible answer combination to make sure each reindeer gets a fair share of results (about 11% each). When editing questions or scoring, keep these passing.

## Coding Guidelines

### File Organization
- `src/lib/` - Pure logic and data (no React components)
- `src/components/` - Reusable React components
- `src/app/` - Next.js pages and layouts
- Single source of truth: Centralize content in `quiz-content.ts`, never duplicate

### Naming Conventions
- **Files**: kebab-case for utilities (`scoring-system.ts`), PascalCase for components (`ResultCard.tsx`)
- **Variables/Functions**: camelCase (`currentQuestion`, `handleAnswer`)
- **Constants**: SCREAMING_SNAKE_CASE (`ANSWER_WEIGHTS`, `RESULTS`)
- **Handlers**: Prefix with `handle` (`handleStart`, `handleShare`)

### TypeScript
- Type everything with interfaces/types
- Use `Record<K, V>` for key-value objects
- Use `keyof typeof` for type-safe lookups
- Never use `any` (use `unknown` if needed)

## React/Next.js Best Practices

### Component Patterns
- One responsibility per component (< 200 lines)
- Lift state to lowest common parent
- Pass handlers down, not setters (`onRetake` vs `setStarted`)
- Use functional state updates: `setState(prev => ({ ...prev, newValue }))`
- Calculate derived state on render, don't store it

### Next.js Conventions
- Default to Server Components
- Only use `'use client'` for hooks, browser APIs, or event listeners
- Use Next.js `Image` component for all images (with width/height)
- Load fonts via `next/font/google` with `display: 'swap'`
- Leverage Static Site Generation (this app uses SSG)

### Performance
- Use stable keys for lists (not array index)
- Memoize expensive calculations with `useMemo`
- Named imports to reduce bundle size
- Lazy load heavy components: `dynamic(() => import('./Heavy'))`

### Security
- Validate user input against known values
- TypeScript strict mode as first defense
- Never use `dangerouslySetInnerHTML` without sanitization
- Always `encodeURIComponent()` for URLs
- External links need `rel="noopener noreferrer"`
- Keep secrets server-side, prefix public vars with `NEXT_PUBLIC_`

## Clean Code Principles

### DRY (Don't Repeat Yourself)
- Single source of truth for content/config
- Extract reusable logic into utility functions
- Never copy-paste code

### KISS (Keep It Simple)
- Simple, direct code over abstractions
- Avoid premature optimization
- No Redux/Context unless actually needed

### SOLID
- **Single Responsibility**: One purpose per file/function
- **Open/Closed**: Extend via data (add to `RESULTS` object), not code modification
- **Dependency Inversion**: Depend on interfaces, not implementations

### Clean Functions
- Small, focused, descriptive names
- Max 3-4 parameters (use object destructuring for more)
- Pure functions when possible (same input = same output)
- Prefix side-effect functions: `handle*`, `set*`, `update*`

### Code Quality
- Self-documenting code with meaningful names
- Comment the "why", not the "what"
- Defensive programming: validate before use, provide fallbacks
- Run `npm run lint` before committing
