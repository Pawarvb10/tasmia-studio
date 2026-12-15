# Instructions for agents

These are for any AI agent (Claude Code or similar) working in this repo.

## Before you build anything

1. Find the workflow in [INDEX.md](INDEX.md) and open its PRD.
2. Check `Status` at the top of the PRD.
   - `Approved` or `Tailored` → you may build.
   - `Draft` or `In review` → **do not build**. You can improve the draft, list open questions and send it for review.
3. Read the module's mock-ups. The PRD says *what*; the mock-ups say *how it looks*. If they disagree, the PRD wins. Add the difference as an open question.

## Drafting a PRD

- Copy [templates/prd.md](templates/prd.md) to `modules/<module>/prd/<NN.N>-<workflow>.md`.
- Keep it short: one workflow, roughly one to two screens of reading.
- Write rules as plain, testable sentences. Give each one an ID (`R1`, `R2`…). Never renumber existing rules; append new ones.
- Put anything you are unsure about under **Open questions**. Don't guess silently.
- Set `Status: Draft`, `Drafted by: <agent>`, and leave `Owner` as the accountable person.
- Add the PRD to [INDEX.md](INDEX.md) and to the module's README.

## Building from a PRD

- Implement only what the rules say. Anything extra goes into the PRD first.
- Reference rule IDs in code comments where the logic lives, e.g. `// PRD 09.1 R3: txn no. required for non-cash`.
- Turn each **Acceptance check** into a test under `test/` where practical.
- Keep demo data consistent with the rules. Counts on tiles must match their lists, totals must reconcile, and no bill may show more paid than billed.
- When done: set `Status: Built`, add a Change log line with the commit, and update `Code:` at the top.

## Changing behaviour later

- Change the PRD first. Set it back to `In review` with a Change log line explaining why.
- After the owner approves, change the code.

## Never

- Set a PRD to `Approved`. Only the owner does.
- Delete a rule. Mark it `~~R5~~ (removed <date>: reason)` instead.
- Put internal costs, wages or margins on anything a customer sees.

## Build & test

```bash
python3 build.py          # writes index.html from src/
python3 test/t11.py       # every screen renders without errors
python3 test/t12.py       # bills, payments, dedup, search, belongings
python3 test/t14.py       # QC → rework → packing, outside work
python3 test/capture_mockups.py   # re-capture docs/modules/*/mockups after a build
```

Tests use Playwright with a system Chrome. See `test/common.py`.
