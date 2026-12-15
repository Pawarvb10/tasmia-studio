# Notes for Claude

- **The client's requirements document (28-11-2026) is the source of truth.** Read `docs/requirements/client-requirements-2026-11-28.md` (PDF beside it) before drafting a PRD or building anything. Every PRD must cite the client sections (§) it implements, and its points must match `docs/requirements/REQUIREMENTS-REGISTER.md`.
- After a build changes what is done, update `docs/requirements/register.py` and regenerate: `python3 docs/requirements/make_register.py && python3 docs/requirements/make_tracker.py`.
- The end-to-end flow across modules is in `docs/WORKFLOW.md`.

- What the app must do lives in `docs/`, module by module. Read `docs/AGENTS.md` before changing code.
- Build only from PRDs whose status is **Approved** (or **Tailored** in a client fork). Never set a PRD to Approved yourself.
- Source is in `src/`; `python3 build.py` writes the single-file app `index.html`. Tests are in `test/`.
