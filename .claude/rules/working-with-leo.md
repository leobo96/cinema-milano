# Working with Leo (the developer)

Preferences observed across sessions. Follow them without being asked.

## Workflow

- Branch every piece of work from `origin/master`. Never stack on another feature branch without asking first.
- Work in a git worktree (`../cinema-milano.worktrees/<name>`), never in the primary tree. Another session may be editing it with uncommitted changes, so don't switch its branch. Copy `.env` (PostHog keys; the dev server 500s without them) and `.env.local`, and run `pnpm install` in the worktree.
- One feature per branch and per PR into `master`. Docs and product decisions (`PRODUCT.md`, specs) are their own commit.
- Commit or push only when asked. "Push to master" means open a PR into master. Only "push direct" means straight to master.
- Check git state and `git fetch` at the start. Report dirty trees and unmerged branches before working.
- Brainstorm, spec, plan, then code. Nothing is built before Leo approves a written design.
- Mutation-check a guard by backing the file up (`cp`) and restoring from the copy, never `git checkout -- <file>`: it also wipes the uncommitted fix being tested.
- Run `/simplify` on the branch diff before declaring a task done, and apply its fixes. Report what was fixed and what was skipped, with the reason. Do it before the commit that finishes the work, not after review comments.
- After `gh pr merge`, check `git log origin/master` before believing an error: a merge can land while gh reports "Base branch was modified".

## Design taste

- **Minimal** in the interface, the copy and the scope: fewest elements and words that do the job. No explanatory notes (the booking link reads just "Biglietti").
- **Static look over motion.** Apply good motion defaults without designing them: springs or ease-out, drag to dismiss, a reduced-motion fallback.
- **Apple feel.** Translucent materials, large titles, grouped lists, pill controls, restrained accent. Skills: `emil-design-eng`, `apple-design` (enabled in global `skillOverrides`; run `/reload-plugins` after changing).
- **Thumb reach.** Primary mobile controls sit at the bottom, not the top.
- **No layout shift.** Detail opens in a drawer (phone) or side panel (desktop), never by expanding inline.
- **Posters first.** The film view is a poster gallery.

## How to work with him on design

- Show options before building: Refero and Mobbin references, then boards on a design canvas. He wants to see reference screens beside the options.
- Prototype early and visually. He reacts to something on screen better than to a description.
- He answers in short fragments, sometimes mid-turn ("minimal", "just biglietti"). Read them as design preferences first and save them to `PRODUCT.md`. Ask only if the scope is truly unclear.
- A canvas comment is a review request: apply it, publish, reply, then resolve the thread. The auto-reply is a promise, so post a correction when you did something different.
- Keep chat replies short. Put detail in files.
