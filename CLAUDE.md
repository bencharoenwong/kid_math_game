# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A math game for young children (ages 5 and 7), built with React, Vite and Tailwind CSS 3. It is an installable offline PWA. Pushing to `main` deploys it to GitHub Pages if the tests pass.

Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm test`.

## Tests

- `npm run test:unit` (Vitest, `tests/unit`) - questions, levels and reading backup files.
- `npm run test:e2e` (Playwright, `tests/e2e`) - plays the built game at both phone sizes: no scrolling, stars, Big Addition, Challenge, heroes, backup, and upgrading old saved data.

GitHub runs both on every pull request and before each deploy.

## Architecture

- `src/modes.jsx` - the list of games. Each entry holds its label, colors, question generator, repeat key, question view, speech and solution text. Add or change a game here.
- `src/App.jsx` - which screen is showing, streak, sounds, speech and session tracking.
- `src/components/Play.jsx` - plays any mode: question, input, feedback, next.
- `src/data/trail.js` - the Number Trail: 22 small steps in order, their question generators, and the rules for passing one.
- `src/components/NumberTrail.jsx`, `TrailWalk.jsx`, `TrailPicture.jsx` - the list of steps, one walk of ten questions, and its pictures.
- `src/components/Challenge.jsx` - one-minute rounds: how many right in 60 seconds.
- `src/components/AnswerPanel.jsx` - question plus number pad or choices, shared by Play and Challenge.
- `src/components/AnswerLog.jsx` - for parents: every answer with its time, filtered by hero.
- `src/components/Backup.jsx` - for parents: save all progress to a file or restore it. `src/utils/backup.js` checks the file; add any new saved field there too.
- `src/components/questions.jsx` - the picture for each kind of question.
- `src/components/LongAddition.jsx` - Big Addition: 3-digit column addition with carrying.
- `src/components/ui.jsx` - shared `Page`, `GameHeader`, `QuestionAndPad`, `Pill`, `Segmented`, `NumberPad` and `Feedback`.
- `src/data/` - question generators and their `easy`/`medium`/`hard` ranges.
- `src/utils/random.js` - `generateFresh` prevents repeated questions. Always generate through it.
- `src/hooks/useStopwatch.js` - answer timing; pauses while the app is in the background.
- `src/hooks/useStats.js` - each hero's progress (`mathGame_heroes`) and the answer log (`mathGame_answers`) in localStorage. Also moves progress over from the older shared keys.

## Rules

- Write all questions from scratch. Never copy worksheets or sequences from Kumon or any other publisher.
- Keep mode ids, trail step ids and `mathGame_*` keys unchanged, or saved progress is lost.
- Every game must fit without scrolling at 360x640 and 390x664, the space phone browsers leave on a small Samsung and an iPhone 12. Use `Page` (it uses `h-dvh`), not `min-h-screen`.
- Change screens with `open` and `goBack` in `App.jsx`, which use browser history so Android's Back button works.
- Buttons are at least 44px tall. The `sideways:` variant is for phones held in landscape.
- Tailwind only finds class names written out in full, so don't build them from pieces.

## Number Trail

- A walk is ten questions; two review the four steps before. No timer is shown, but answer times go in the parent log like any other.
- A step new to a hero starts with a worked example. A miss or the Clue button shows a hint. A missed question comes back at the end.
- Two walks in a row with 9 of 10 right first time, without a clue, pass a step. Any step can be opened. The hero's starting level sets the first suggested step.
- It earns points and stars like the other games, saved under the mode id `trail`. They don't change any other game's level.

## Gamification

+10 per correct answer; a star for every 5 correct in a row. Stars earned in a mode raise its level: medium at 10, hard at 25, never below the starting level a parent sets. Big Addition's level is picked in the game instead.

Challenges don't earn stars or points, because their level is picked by hand. Each child plays as their own hero. Stars, levels, best scores and settings are all kept per hero.
