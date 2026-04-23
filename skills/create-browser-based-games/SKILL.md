---
name: create-browser-based-games
description: Plan, scaffold, build, and iterate browser-based games using a plan-first workflow and repeated live-browser testing. Use when users ask to create a web game from scratch, define gameplay loops and controls, generate visual assets, tune feel/UI, or wire optional OpenAI-powered game features.
---

# Create Browser-Based Games

Build games in two phases: planning first, implementation second.

## 1) Define the game before coding

Create a `PLAN.md` with concrete decisions for:

- player goal
- main gameplay loop
- controls and input mapping
- win/lose states
- progression and difficulty scaling
- art direction and UI style
- stack and hosting assumptions
- milestone order

Use `references/plan-template.md` when you need a starting structure.

## 2) Set up project operating files

Create and maintain:

- `.logs/` for execution logs and key decisions
- `.prompts/` for reusable image-generation prompts (when assets are generated)

Log each milestone and major iteration outcome in a dated log file.

## 3) Build in milestone order

Default stack unless the user specifies otherwise:

- frontend shell: Next.js
- rendering/game loop: Phaser (or PixiJS)
- backend (if needed): Fastify + WebSockets
- persistence (if needed): Postgres + Redis

Start with a playable core loop before adding advanced systems.

## 4) Use skills deliberately

If available in the environment, use:

- `$playwright` (or equivalent Playwright interactive skill) to run the game and tune controls/timing/UI against the live build
- `$imagegen` to generate concept art, sprites, backgrounds, and UI assets
- `$openai-docs` before implementing OpenAI API features

When generating asset batches, always save the exact prompts in `.prompts/` so style can be reproduced.

## 5) Validation loop

For each milestone:

1. run build/test commands
2. launch the game and verify interaction behavior
3. fix control, timing, collision, and UI issues
4. re-test in browser
5. log results under `.logs/`

Prioritize gameplay clarity and responsiveness over feature count.

## 6) Delivery checklist

Before handing off, confirm:

- `PLAN.md` matches shipped behavior
- controls and win/fail states are implemented and testable
- assets are organized and prompt history exists (if image generation was used)
- logs in `.logs/` explain key technical decisions and iteration results
