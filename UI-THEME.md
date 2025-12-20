# UI Theme Guide

This document defines the visual design system for Santa's AI Reindeer Quiz.

## Design Philosophy

**Festive & Playful**: Bright, colorful, fun aesthetic inspired by Google's Santa Tracker
**Glassmorphism**: Semi-transparent backgrounds with blur effects for depth
**Smooth Interactions**: Gentle animations and hover effects throughout
**Winter Theme**: Snow animations, icy blues, and holiday colors

## Color Palette

### Primary Colors
```css
--santa-red: #FF4646        /* Primary CTA, headings, gradients */
--winter-blue: #4AA9FF      /* Backgrounds, accents */
--elf-green: #4CAF84        /* Buttons, success states, borders */
--snow-yellow: #FFD700      /* Accents, highlights */
```

### Neutrals & Backgrounds
```css
--ice-blue: #E8F4FF         /* Light backgrounds, subtle fills */
--snow-white: #FFFFFF       /* Cards, text on dark backgrounds */
--night-blue: #1B3F8B       /* Body text, dark accents */
```

### Usage Guidelines
- **Santa Red**: Main headings, share buttons, primary actions
- **Elf Green**: Primary buttons, progress bars, success indicators, trait tags
- **Winter Blue**: Background gradients, decorative accents
- **Night Blue**: Body text, secondary text
- **Ice Blue**: Subtle backgrounds, light fills

## Typography

### Font Family
```css
font-family: 'Nunito', system-ui, -apple-system, sans-serif;
```

**Weights Available**: 400 (Regular), 600 (SemiBold), 700 (Bold), 800 (ExtraBold)

### Text Styles

**Display/Headings**
```css
.survey-header {
  font-size: 2.5rem;           /* 40px */
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #FF4646, #FF6B6B);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

**Body Text**
```css
.survey-container p {
  font-size: 1.125rem;         /* 18px */
  font-weight: 600;
  line-height: 1.5;
  color: var(--night-blue);
}
```

**Question Text**
```css
.question-card {
  font-size: 1.125rem;         /* 18px */
  font-weight: 600;
  line-height: 1.5;
}
```

**Question Numbers**
```css
.question-number-text {
  font-size: 1.1rem;           /* 17.6px */
  font-weight: 700;
  color: var(--elf-green);
}
```

### Responsive Typography
```css
@media (max-width: 480px) {
  .survey-header { font-size: 2rem; }      /* 32px */
  .question-number-text { font-size: 1rem; } /* 16px */
}
```

## Spacing & Layout

### Container
```css
.survey-container {
  max-width: 800px;
  padding: 2rem;               /* 32px */
  margin: 1rem auto;           /* 16px auto */
  border-radius: 20px;
}
```

### Content Areas
```css
.options-container {
  max-width: 600px;
  margin: 2rem auto;           /* 32px auto */
  padding: 0 1rem;             /* 0 16px */
}
```

### Gaps
- Cards/Options: `0.75rem` (12px)
- Trait Tags: `8px`
- Buttons: `1rem` (16px)

## Components

### Buttons

**Primary Button (Green)**
```css
.survey-button {
  background: linear-gradient(135deg, #4CAF84, #6FCF9D);
  color: #FFFFFF;
  padding: 12px 24px;
  border-radius: 25px;
  font-weight: 700;
  box-shadow: 0 4px 15px rgba(76, 175, 132, 0.3);
  transition: all 0.2s ease;
}

.survey-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 132, 0.4);
}
```

**Share Button (Red)**
```css
.share-button-primary {
  background: linear-gradient(135deg, #FF4646, #FF6B6B);
  color: #FFFFFF;
  padding: 1rem 2rem;          /* 16px 32px */
  border-radius: 30px;
  font-size: 1.1rem;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(255, 70, 70, 0.2);
}

.share-button-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 70, 70, 0.3);
}
```

### Cards

**Option Card**
```css
.option-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  padding: 1.25rem 1.5rem;     /* 20px 24px */
  margin: 0.75rem 0;           /* 12px 0 */
  border-radius: 12px;
  border: 2px solid transparent;
  box-shadow: 0 2px 8px rgba(76, 175, 132, 0.05);
  transition: all 0.2s ease;
}

.option-card:hover {
  background: rgba(76, 175, 132, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(76, 175, 132, 0.15);
}

.option-card:active {
  background: #4CAF84;
  color: white;
  transform: scale(0.96);
}

/* Selected answer indicator */
.option-card-selected {
  background: rgba(76, 175, 132, 0.2);
  border: 2px solid #4CAF84;
  box-shadow: 0 4px 16px rgba(76, 175, 132, 0.25);
}

.option-card-selected .checkmark {
  color: #4CAF84;
  flex-shrink: 0;
  margin-left: 1rem;
}
```

**Survey Container (Glassmorphism)**
```css
.survey-container {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
}
```

### Progress Bar
```css
.progress-bar {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  height: 8px;
  max-width: 600px;
}

.progress-fill {
  background: #4CAF84;         /* Elf green */
  height: 100%;
  transition: width 0.3s ease;
}
```

### Trait Tags
```css
.trait-tag {
  background: rgba(76, 175, 132, 0.1);
  color: #4CAF84;
  border: 1px solid rgba(76, 175, 132, 0.2);
  padding: 0.5rem 1rem;        /* 8px 16px */
  border-radius: 20px;
  font-weight: 700;
}
```

### Avatar/Profile Image
```css
.reindeer-avatar {
  border-radius: 50%;
  border: 10px solid #FFFFFF;
  box-shadow:
    0 0 0 6px #4CAF84,         /* Green ring */
    0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.reindeer-avatar:hover {
  transform: scale(1.05);
}
```

### Navigation Buttons

**Back Button (Top Position)**
```css
.top-navigation {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 1rem;          /* 16px */
  min-height: 48px;             /* Prevents layout shift */
}

.nav-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  border-radius: 12px;
  border: 2px solid rgba(76, 175, 132, 0.2);
  font-weight: 600;
  color: var(--elf-green);
  box-shadow: 0 2px 8px rgba(76, 175, 132, 0.1);
  transition: all 0.2s ease;
}

.nav-button:hover {
  background: rgba(76, 175, 132, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(76, 175, 132, 0.2);
}
```

**UX Pattern**:
- Selecting an answer auto-advances to the next question (Typeform-style)
- Back button positioned at top to prevent layout shift
- Only shown when user can go back (Q2+)
- Previously selected answers show with green checkmark when revisiting
- `min-height` on container prevents content jump when button appears/disappears

### Modals

**Share Modal**
```css
.modal-overlay {
  background: rgba(27, 27, 27, 0.75);
  animation: fadeIn 0.3s ease;
}

.share-modal {
  background: rgba(255, 255, 255, 0.95);
  padding: 2rem;               /* 32px */
  border-radius: 24px;
  max-width: 360px;
  box-shadow:
    0 4px 20px rgba(27, 63, 139, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.5);
  animation: slideUp 0.3s ease;
}
```

**Share Option Buttons**
```css
.share-option-button {
  background: rgba(255, 255, 255, 0.9);
  padding: 14px 18px;
  border-radius: 12px;
  border: 2px solid transparent;
  font-weight: 600;
  transition: all 0.2s ease;
}

.share-option-button:hover {
  transform: translateY(-2px);
  border-color: currentColor;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

/* Platform-specific colors */
.twitter { color: #1DA1F2; }
.facebook { color: #1877F2; }
.whatsapp { color: #25D366; }
```

## Effects & Animations

### Background Gradient
```css
body {
  background: linear-gradient(180deg,
    #4AA9FF 0%,      /* Deep sky blue */
    #87CEFA 50%,     /* Light sky blue */
    #B7E4FF 100%     /* Very light blue */
  );
  background-attachment: fixed;
}
```

### Snow Animation
```css
.snow-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  pointer-events: none;
  animation: snow 20s linear infinite;
  /* Radial gradients creating snowflakes */
}

@keyframes snow {
  0% { background-position: 0px 0px; }
  100% { background-position: 500px 1000px; }
}
```

### Hover Effects Pattern
```css
/* Standard hover for interactive elements */
:hover {
  transform: translateY(-2px);
  box-shadow: [enhanced shadow];
}

/* Active/pressed state */
:active {
  transform: scale(0.96);
}
```

### Gradient Text
```css
background: linear-gradient(135deg, #FF4646, #FF6B6B);
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;
```

### Snowflake Ornaments
```css
@keyframes twinkle {
  0%, 100% {
    opacity: 0.6;
    transform: scale(0.9) translateY(0);
  }
  50% {
    opacity: 1;
    transform: scale(1.1) translateY(-2px);
  }
}

.ornament {
  animation: twinkle 2s infinite ease-in-out;
}
```

## Responsive Breakpoints

### Mobile (480px and below)
```css
@media (max-width: 480px) {
  .survey-container { padding: 1.5rem; }
  .survey-header { font-size: 2rem; }
  .reindeer-profile { width: 180px; height: 180px; }
}
```

### Small Mobile (375px and below)
```css
@media (max-width: 375px) {
  .survey-container { padding: 1.25rem; }
  .reindeer-profile { width: 160px; height: 160px; }
}
```

## Accessibility

### Focus States
```css
.survey-button:focus,
.option-card:focus {
  outline: none;
  /* Visible focus via shadows/transforms instead */
}
```

### Touch Targets
- Minimum button height: `48px` (iOS/Android recommendation)
- Option cards padding: `1.25rem 1.5rem` (20px 24px)
- No hover effects on touch devices:
  ```css
  @media (hover: hover) {
    .option-card:hover { /* hover styles */ }
  }
  ```

### High Contrast
- Text on white backgrounds uses `--night-blue` (#1B3F8B) for sufficient contrast
- Buttons use solid color fills, not just borders
- Active states provide clear visual feedback

## Design Patterns

### Glassmorphism Formula
```css
background: rgba(255, 255, 255, 0.8-0.95);
backdrop-filter: blur(8px);
border-radius: 12px-24px;
box-shadow: 0 [offset] [blur] rgba([color], 0.1-0.2);
```

### Gradient Formula
```css
background: linear-gradient(135deg, [color], [lighter-variant]);
```

### Shadow Elevation
- **Low**: `0 2px 8px rgba(76, 175, 132, 0.05)`
- **Medium**: `0 4px 16px rgba(76, 175, 132, 0.15)`
- **High**: `0 8px 32px rgba(31, 38, 135, 0.15)`
- **Hover**: Increase blur and offset by 50%

### Transition Standard
```css
transition: all 0.2s ease;
```

## Usage Examples

### Creating a New Button
```css
.new-button {
  background: linear-gradient(135deg, var(--elf-green), #6FCF9D);
  color: var(--snow-white);
  padding: 12px 24px;
  border-radius: 25px;
  font-weight: 700;
  box-shadow: 0 4px 15px rgba(76, 175, 132, 0.3);
  transition: all 0.2s ease;
}

.new-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 132, 0.4);
}
```

### Creating a New Card
```css
.new-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
}
```

### Adding Text with Gradient
```css
.gradient-text {
  background: linear-gradient(135deg, var(--santa-red), #FF6B6B);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 800;
}
```
