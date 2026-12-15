# Notes for Claude

- What the app must do lives in `docs/`, module by module. Read `docs/AGENTS.md` before changing code.
- Build only from PRDs whose status is **Approved** (or **Tailored** in a client fork). Never set a PRD to Approved yourself.
- Source is in `src/`; `python3 build.py` writes the single-file app `index.html`. Tests are in `test/`.
