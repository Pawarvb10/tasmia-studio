# Tasmia Studio — product docs

This folder is the source of truth for **what** the app does. The code in `src/` is built from it.

Every module has **mock-ups** (what it looks like) and **one short PRD per workflow** (what it must do). Agents draft the PRDs and build from them. A person stays accountable for each one.

→ **[Client requirements, 28-11-2026](requirements/client-requirements-2026-11-28.md)**: the source of truth ([PDF](requirements/TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf))
→ **[Requirements register](requirements/REQUIREMENTS-REGISTER.md)**: every client point, built / partly built / not built / needs clarification
→ **[End-to-end workflow](WORKFLOW.md)**: how the modules fit together, with the process-flow diagram
→ **[Index of all modules and workflows](INDEX.md)**: mock-ups and PRDs
→ **[Client project tracker (Excel)](requirements/Tasmia-Studio-Project-Tracker.xlsx)**: module-wise completeness, pending work, clarifications, client feedback

---

## How a workflow goes from idea to code

```
0. Client requirements document (28-11-2026) → requirements register (every point has an ID)

1. Mock-up        2. PRD draft        3. PRD review        4. Build           5. Own
   (shape it)        (agent)             (owner)              (agent)            (owner)
   ───────────►      ───────────►        ───────────►         ───────────►       ───────────►
   owner shapes      agent writes        owner edits,         agent builds        owner signs the
   the screens       the PRD from        answers open         only from an        final file and
   with the agent    mock-ups + notes    questions, approves  Approved PRD        stays accountable
```

The owner is in the loop in **three places**:

| # | Where | What the owner does |
|---|---|---|
| 1 | **Shaping the mock-ups** | Comment on the screens in `modules/<module>/mockups/`. The agent redraws until the layout is right. Nothing is written up until the screens feel right. |
| 2 | **Reviewing each PRD** | Read the draft, fix the rules, answer the open questions, then set `Status: Approved`. Reviews happen in a pull request, one PRD per review where possible. |
| 3 | **Owning the final file** | The approved PRD is the contract. The owner named at the top is accountable for it. Agents may propose changes but never approve them. |

### Status values (top of every PRD)

| Status | Meaning | Who sets it |
|---|---|---|
| `Draft` | Written by an agent, not reviewed | Agent |
| `In review` | Owner is reviewing; open questions listed | Agent or owner |
| `Approved` | Owner signed off; agents may build from it | **Owner only** |
| `Built` | Code matches the PRD; acceptance checks pass | Agent (after tests) |
| `Tailored` | Changed for a client fork (see below) | Owner of the fork |

> The PRDs in this first pass are **`Draft`**. They were written from the v4 build and the client's 28-11-2026 requirement list, so they describe what exists today. Review them before any new build work.

---

## Rules for agents

See **[AGENTS.md](AGENTS.md)**. In short:

- Build only from a PRD whose status is `Approved` (or `Tailored` in a fork).
- Every rule in a PRD has an ID (`R1`, `R2`…). Code comments and tests refer to rule IDs, so a rule can be traced to the code that implements it.
- If the code needs to differ from the PRD, change the PRD first and send it back to `In review`. Never quietly change behaviour.
- Never set a PRD to `Approved`.

---

## Tailoring a fork for another client

This repo is the **baseline** product. When it is forked for another boutique, the PRDs in the fork are edited to fit that client:

1. Edit the PRD **in the fork**, not here.
2. Keep baseline rule IDs as they are. Mark a changed rule `R4 (tailored)`. Add client-only rules as `T1`, `T2`… so baseline updates can still be merged in.
3. Record every change in the PRD's **Tailoring** table: what changed, why, and who approved it.
4. Set `Status: Tailored` and name the fork's owner.
5. Agents in the fork build from the tailored PRD.

Changes that would help every client should come back here as a pull request against the baseline PRD.

---

## Folder layout

```
docs/
├── README.md            ← this file: the process
├── INDEX.md             ← every module and workflow, with status and owner
├── AGENTS.md            ← how agents draft PRDs and build from them
├── templates/
│   ├── prd.md           ← copy this to start a new workflow PRD
│   └── mockup-brief.md  ← short brief to start a new mock-up
└── modules/
    └── NN-module/
        ├── README.md    ← what the module covers, its mock-ups and PRDs
        ├── mockups/     ← screens (PNG now; HTML prototypes later)
        └── prd/         ← one Markdown PRD per workflow
```
