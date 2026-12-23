# Writes REQUIREMENTS-REGISTER.md from register.py
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from register import R, MODULES, ACCEPT, LABEL, sortkey
ICON = {'B': '✅', 'P': '🟡', 'N': '⬜', 'Q': '❓', 'R': '✖️'}
def pct(L):
    L = [x for x in L if x['st'] != 'R']
    return round(100 * sum(1 if x['st'] == 'B' else .5 if x['st'] == 'P' else 0 for x in L) / len(L)) if L else 0
def prdlink(p):
    return p
L = ['# Requirements register — client document of 28-11-2026 vs v4', '',
     'Every point in the [client requirements](client-requirements-2026-11-28.md) ([PDF](TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf)) with its build status and the PRD that covers it.',
     'IDs follow the client\'s section numbers (`6.12` = §6, 12th point). Checked against the v4 build on 2026-12-15; Change request 1 added on 2026-12-22. Generated from [`register.py`](register.py), so edit that file, then run `python3 docs/requirements/make_register.py`.', '',
     'Includes **[Change request 1 of 22-12-2026](change-request-1-2026-12-22.md)**: points the client removed are marked ✖️ and left out of % complete; new points are `CR1.n`, `CR2.n` for [Change request 2](change-request-2-2026-12-23.md) and `CR3.n` for [Change request 3](change-request-3-2026-12-23.md).', '', '**Legend:** ✅ Built · 🟡 Partly built · ⬜ Not built · ❓ Needs client clarification before building · ✖️ Removed by client (CR-1). **PRD** `new 07.3` = a PRD to be added when the PRDs are calibrated.', '',
     '## Summary by module', '', '| Module | Client § | Active points | ✅ | 🟡 | ⬜ | ❓ | ✖️ | Complete* |', '|---|---|---|---|---|---|---|---|---|']
tot = []
for m, sec in MODULES:
    X = [x for x in R if x['mod'] == m]; tot += X
    c = {k: sum(1 for x in X if x['st'] == k) for k in 'BPNQR'}
    L.append(f"| [{m}](#{m.lower().replace(' & ', '--').replace(',', '').replace(' ', '-')}) | {sec} | {len(X) - c['R']} | {c['B']} | {c['P']} | {c['N']} | {c['Q']} | {c['R']} | {str(pct(X)) + '%' if len(X) > c['R'] else 'removed'} |")
c = {k: sum(1 for x in tot if x['st'] == k) for k in 'BPNQR'}
L += [f"| **Total** | | **{len(tot) - c['R']}** | **{c['B']}** | **{c['P']}** | **{c['N']}** | **{c['Q']}** | **{c['R']}** | **{pct(tot)}%** |", '',
      '\\* Complete = (built + ½ × partly built) ÷ active points (removed points excluded). It measures coverage of the client\'s points, not effort remaining.', '']
for m, sec in MODULES:
    X = [x for x in R if x['mod'] == m]
    L += [f'## {m}', f'Client {sec} · ' + (f'{pct(X)}% complete' if any(x["st"] != "R" for x in X) else 'removed by client (CR-1)'), '', '| ID | Client requirement | Status | PRD | Notes |', '|---|---|---|---|---|']
    L += [f"| {x['id']} | {x['req']} | {ICON[x['st']]} {LABEL[x['st']]} | {x['prd']} | {x['note']}{(' **Question:** ' + x['q']) if x['q'] else ''} |" for x in sorted(X, key=lambda x: sortkey(x['id']))]
    L.append('')
L += ['## Questions for the client', 'These need an answer before the related point is built or changed.', '', '| # | ID | Question | Status of point |', '|---|---|---|---|']
L += [f"| {i+1} | {x['id']} | {x['q']} | {ICON[x['st']]} {LABEL[x['st']]} |" for i, x in enumerate([x for x in R if x['q']])]
L += ['', '## Acceptance scenarios (client §26)', '', '| # | Scenario | Expected result | Status | Evidence / gap |', '|---|---|---|---|---|']
L += [f'| {i+1} | {a} | {b} | {ICON[s]} {LABEL[s]} | {e} |' for i, (a, b, s, e) in enumerate(ACCEPT)]
L.append('')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'REQUIREMENTS-REGISTER.md'), 'w').write('\n'.join(L))
print(len(tot), c, pct(tot))
