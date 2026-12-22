# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A math game for young children (ages 5 and 7), built with React, Vite and Tailwind CSS 3. It is an installable offline PWA. Pushing to `main` deploys it to GitHub Pages.

Commands: `npm run dev`, `npm run build`, `npm run preview`. There is no test suite.

## Architecture

- `src/modes.jsx` - the list of games. Each entry holds its label, colors, question generator, repeat key, question view, speech and solution text. Add or change a game here.
- `src/App.jsx` - which screen is showing, streak, sounds, speech and session tracking.
- `src/components/Play.jsx` - plays any mode: question, input, feedback, next.
- `src/components/questions.jsx` - the picture for each kind of question.
- `src/components/LongAddition.jsx` - Big Addition: 3-digit column addition with carrying.
- `src/components/ui.jsx` - shared `Page`, `Pill`, `NumberPad` and `Feedback`.
- `src/data/` - question generators and their `easy`/`medium`/`hard` ranges.
- `src/utils/random.js` - `generateFresh` prevents repeated questions. Always generate through it.
- `src/hooks/useStats.js` - progress, saved in localStorage under `mathGame_*` keys.

## Rules

- Keep mode ids and `mathGame_*` keys unchanged, or saved progress is lost.
- Every game must fit without scrolling at 360x640 and 390x664, the space phone browsers leave on a small Samsung and an iPhone 12. Use `Page` (it uses `h-dvh`), not `min-h-screen`.
- Tailwind only finds class names written out in full, so don't build them from pieces.

## Gamification

+10 per correct answer; a star for every 5 correct in a row. Stars earned in a mode raise its level: medium at 10, hard at 25. Big Addition's level is picked by hand instead.
