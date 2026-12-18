# Writes REQUIREMENTS-REGISTER.md from register.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from register import R, MODULES, ACCEPT, LABEL
ICON = {'B': '✅', 'P': '🟡', 'N': '⬜', 'Q': '❓'}
def pct(L): return round(100 * sum(1 if x['st'] == 'B' else .5 if x['st'] == 'P' else 0 for x in L) / len(L)) if L else 0
def prdlink(p):
    return p
L = ['# Requirements register — client document of 28-11-2026 vs v4', '',
     'Every point in the [client requirements](client-requirements-2026-11-28.md) ([PDF](TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf)) with its build status and the PRD that covers it.',
     'IDs follow the client\'s section numbers (`6.12` = §6, 12th point). Checked against the v4 build on 2026-12-15. Generated from [`register.py`](register.py), so edit that file, then run `python3 docs/requirements/make_register.py`.', '',
     '**Legend:** ✅ Built · 🟡 Partly built · ⬜ Not built · ❓ Needs client clarification before building. **PRD** `new 07.3` = a PRD to be added when the PRDs are calibrated.', '',
     '## Summary by module', '', '| Module | Client § | Points | ✅ | 🟡 | ⬜ | ❓ | Complete* |', '|---|---|---|---|---|---|---|---|']
tot = []
for m, sec in MODULES:
    X = [x for x in R if x['mod'] == m]; tot += X
    c = {k: sum(1 for x in X if x['st'] == k) for k in 'BPNQ'}
    L.append(f"| [{m}](#{m.lower().replace(' & ', '--').replace(',', '').replace(' ', '-')}) | {sec} | {len(X)} | {c['B']} | {c['P']} | {c['N']} | {c['Q']} | {pct(X)}% |")
c = {k: sum(1 for x in tot if x['st'] == k) for k in 'BPNQ'}
L += [f"| **Total** | | **{len(tot)}** | **{c['B']}** | **{c['P']}** | **{c['N']}** | **{c['Q']}** | **{pct(tot)}%** |", '',
      '\\* Complete = (built + ½ × partly built) ÷ points. It measures coverage of the client\'s points, not effort remaining.', '']
for m, sec in MODULES:
    X = [x for x in R if x['mod'] == m]
    L += [f'## {m}', f'Client {sec} · {pct(X)}% complete', '', '| ID | Client requirement | Status | PRD | Notes |', '|---|---|---|---|---|']
    L += [f"| {x['id']} | {x['req']} | {ICON[x['st']]} {LABEL[x['st']]} | {x['prd']} | {x['note']}{(' **Question:** ' + x['q']) if x['q'] else ''} |" for x in sorted(X, key=lambda x: [int(p) for p in x['id'].split('.')])]
    L.append('')
L += ['## Questions for the client', 'These need an answer before the related point is built or changed.', '', '| # | ID | Question | Status of point |', '|---|---|---|---|']
L += [f"| {i+1} | {x['id']} | {x['q']} | {ICON[x['st']]} {LABEL[x['st']]} |" for i, x in enumerate([x for x in R if x['q']])]
L += ['', '## Acceptance scenarios (client §26)', '', '| # | Scenario | Expected result | Status | Evidence / gap |', '|---|---|---|---|---|']
L += [f'| {i+1} | {a} | {b} | {ICON[s]} {LABEL[s]} | {e} |' for i, (a, b, s, e) in enumerate(ACCEPT)]
L.append('')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'REQUIREMENTS-REGISTER.md'), 'w').write('\n'.join(L))
print(len(tot), c, pct(tot))
