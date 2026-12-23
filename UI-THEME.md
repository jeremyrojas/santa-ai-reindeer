# UI Theme Guide

The look is a dark pine night lit by Christmas lights. Screens stay simple; the lights, the gold and the 3D characters bring the flash.

## Where things live

| File | What it styles |
| --- | --- |
| `src/styles/quiz.css` | Color tokens, snow, lights, start, question and result screens |
| `src/styles/mascot.css` | 3D characters and the glow behind them |
| `src/styles/share-modal.css` | Share dialog |
| `src/app/globals.css` | Tailwind only |

## Colors

Defined as custom properties in `quiz.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--pine` | `#0C2B26` | Page background |
| `--pine-raised` | `#17423A` | Answers, trait tags, share dialog |
| `--pine-hover` | `#1F5449` | Hovered answer |
| `--gold` | `#FFC83D` | Main button, picked answer, role on the result, focus ring |
| `--ink` | `#10231F` | Text on gold |
| `--snow` | `#F4F7EC` | Text and the snow hill |
| `--snow-soft`, `--snow-muted` | `#D5E4DB`, `#BFD6CB` | Longer text, letters on answers |
| `--lilac` | `#C9B8FF` | Runner-up tag |

Gold means "this one": one gold element per screen. Bulb colors belong to the lights only. Each reindeer has a `--tint` in `mascot.css` for its glow; Rudolph's is red.

## Type

Bricolage Grotesque, loaded with `next/font` in `layout.tsx`. Titles are weight 800 with tight tracking (`.screen-title`), answers 500, buttons 700. Text is left aligned.

## Pieces

- **`LightString`**: one bulb per question across the top. It is the progress bar, so the bulb of the current question lights up. All bulbs are on at the start and on the result.
- **Answers** (`.option`): stacked with a 10-12px gap, never stretched to fill the screen. A picked answer turns gold for 350ms before the next question.
- **Host** (`host` in `quiz-content.ts`): the reindeer on the snow hill next to a question. It is decoration and says nothing about the answers. It shrinks when the answers need the room.
- **`Mascot`**: the live 3D character on the start and result screens.
- **Share cards and icons**: drawn in the same look by `npm run mascots`. The home page shares `og/home.png`, each result page its own reindeer. After redrawing cards, raise the version in `src/lib/share-image.ts` so social apps fetch them again.

## Layout

Phones get one column. From 900px wide, the question sits left and the answers right, and the start and result screens put the character next to the text. Check short screens too (360x640 and 1366x650).

## Motion

Snow falls slowly, characters bob and a new bulb flares once. All of it stops under `prefers-reduced-motion`.
