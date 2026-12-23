# Instructions for agents

These are for any AI agent (Claude Code or similar) working in this repo.

## Source of truth

The client's [requirements document of 28-11-2026](requirements/client-requirements-2026-11-28.md) ([PDF](requirements/TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf)) is what every PRD is built from. Each of its points has an ID and a status in the [requirements register](requirements/REQUIREMENTS-REGISTER.md). A PRD rule must cite the point IDs it covers (e.g. `R3 [§20.8]`). A client point with no PRD rule is a gap; raise it. Never drop a client point silently. If a PRD has to differ from the document, record it as an open question for the client.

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
- Update the point statuses in `requirements/register.py` and regenerate the register and the client tracker (`make_register.py`, `make_tracker.py`).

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
python3 test/t14.py       # v4 QC → rework → packing, outside work (switches the removed modules back on)
python3 test/t15.py       # CR-1: every screen renders
python3 test/t16.py       # CR-1: job card → TD bill → update → QC → delivered; wages with auto advance
python3 test/t17.py       # CR-1: add a person with KYC documents (owner only)
python3 test/t18.py       # CR-1 review: design on the job card, job card page & PDF, alerts, family payment
python3 test/t19.py       # CR-2: all 15 points (materials/outside work off, no units, dates, mobile, measurements, WhatsApp, red dues, cashbook, vendor payments, terms, clear data, QC, belongings, images)
python3 test/t20.py       # CR-3: job card sections, history, billing tab, bill / receipt WhatsApp, cashbook layout, dates, recurring deposit
python3 test/capture_mockups.py   # re-capture docs/modules/*/mockups after a build
```

Tests use Playwright with a system Chrome. See `test/common.py`.
