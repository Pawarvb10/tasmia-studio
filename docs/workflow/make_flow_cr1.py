# Draws docs/workflow/process-flow.svg: the end-to-end studio process from the client document (28-11-2026),
# one swim-lane per module, each step coloured by build status. Edit NODES / EDGES and re-run.
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'process-flow.svg')

LANES = ['Customer & front desk', 'Job card & invoice', 'Planner & QC', 'Outside work', 'Accounts']
LW, CW, LH, TOP = 190, 168, 134, 118   # lane label width, column width, lane height, top of lanes
BW, BH = 148, 100                      # box size

# id: (lane, col, step no., title, detail, status B/P/N, ref)
NODES = {
 'visit':  (0, 0, 1, 'Customer walks in', 'Find by name / mobile · new customer per person · gender · relation', 'P', 'CR1.20, 1.22'),
 'jc':     (1, 1, 2, 'New job card', 'Blouse or suit · one article · BL / ST code · smart search', 'N', 'CR1.3, 1.4'),
 'meas':   (1, 2, 3, 'Measurements', 'Women / Men × Top / Bottom · full chart · last values pre-filled', 'N', 'CR1.19, 1.21'),
 'design': (1, 3, 4, 'Design & work items', 'Sketch / photos / khaka · approval · items clicked, cost typed per unit', 'P', 'CR1.5, 1.10'),
 'dup':    (0, 3, 0, 'Duplicate article', 'Next piece pre-filled · edit differences only', 'N', 'CR1.9'),
 'inv':    (1, 4, 5, 'Generate invoice', 'TD-0001 · one per client per visit · advance none / part / full · PDF · WhatsApp', 'P', 'CR1.13–1.17'),
 'upd':    (0, 5, 0, 'Update invoice', 'Cancel & reissue new no. · both linked · payments carried', 'N', 'CR1.16'),
 'plan':   (2, 4, 6, 'Planner', 'Internal date = delivery − 6 · by date / article / order', 'P', 'CR1.25'),
 'qc':     (2, 5, 7, 'QC tick', 'Pass, or reject → rework closure date · client & internal dates', 'P', 'CR1.26'),
 'deliv':  (2, 6, 8, 'Delivered', 'One tap on the invoice · leaves the planner', 'P', 'CR1.28'),
 'out':    (3, 5, 0, 'Outside work', 'Outward / inward slips (as is)', 'P', '§15'),
 'cpay':   (4, 4, 0, 'Customer payments', 'Advance & instalments · split across bills incl. relatives · txn no. for non-cash', 'P', 'CR1.18, 1.24'),
 'pay':    (4, 2, 0, 'Wages & salaries', 'Units & amount typed · − advance − leaves − deductions · slips', 'P', 'CR1.30–1.35'),
 'vend':   (4, 5, 0, 'Vendor payments', 'Total − advance − adjustments', 'P', 'CR1.32'),
 'cash':   (4, 6, 9, 'Cashbook & reports', 'Daily closing · outflow by role & vendor · weekly / monthly report', 'P', '§22, CR1.36–37'),
}
EDGES = [
 ('visit', 'jc', 'flow', ''), ('jc', 'meas', 'flow', ''), ('meas', 'design', 'flow', ''), ('design', 'inv', 'flow', ''),
 ('design', 'dup', 'data', 'same client'), ('inv', 'upd', 'data', 'edit'), ('inv', 'plan', 'data', 'auto'),
 ('inv', 'cpay', 'money', 'advance'), ('plan', 'qc', 'flow', ''), ('qc', 'deliv', 'flow', ''),
 ('out', 'qc', 'flow', 'returns'), ('cpay', 'cash', 'money', ''), ('vend', 'cash', 'money', ''), ('pay', 'cash', 'money', ''),
]
ST = {'B': ('#e6f3eb', '#2e7d4f', 'Built'), 'P': ('#fdf2dc', '#b7791f', 'Partly built'), 'N': ('#f2f2f2', '#8a8a8a', 'Not built')}
LANECOL = ['#f8f4f6', '#ffffff']

ncols = 7
W = LW + ncols * CW + 20
H = TOP + len(LANES) * LH + 150
def box(n):
    l, c = NODES[n][0], NODES[n][1]
    x = LW + c * CW + (CW - BW) / 2; y = TOP + l * LH + (LH - BH) / 2
    return x, y
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def wrap(s, n):
    out, line = [], ''
    for w in s.split():
        if len(line) + len(w) + 1 > n: out.append(line); line = w
        else: line = (line + ' ' + w).strip()
    if line: out.append(line)
    return out

S = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Inter, Segoe UI, Helvetica, Arial, sans-serif">',
     '<defs>',
     '<marker id="a-flow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#5b2a3c"/></marker>',
     '<marker id="a-money" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2c6e8f"/></marker>',
     '<marker id="a-back" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b3261e"/></marker>',
     '<marker id="a-data" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#7a7a7a"/></marker>',
     '</defs>', f'<rect width="{W}" height="{H}" fill="#fbf9f7"/>',
     f'<text x="24" y="38" font-size="24" font-weight="700" fill="#5b2a3c">Tasmia Designers — studio process after Change request 1 (22-12-2026)</text>',
     f'<text x="24" y="62" font-size="13.5" fill="#555">Allocation, material prep and hand-over tracking removed by the client. Numbered steps are the main path; colours show what the v4 build covers today.</text>',
     f'<rect x="{LW}" y="76" width="{ncols * CW}" height="30" rx="6" fill="#5b2a3c"/>',
     f'<text x="{LW + ncols * CW / 2}" y="96" font-size="13" fill="#fff" text-anchor="middle" font-weight="600">Dashboard: New job card (Blouse / Suit) · Record payment · Outside work · Find customer · Needs attention: QC / rework due in 2 days · urgent</text>']
for i, name in enumerate(LANES):
    y = TOP + i * LH
    S.append(f'<rect x="0" y="{y}" width="{W}" height="{LH}" fill="{LANECOL[i % 2]}" stroke="#e5dde1"/>')
    S.append(f'<rect x="0" y="{y}" width="{LW - 10}" height="{LH}" fill="#efe6ea"/>')
    for k, t in enumerate(wrap(name, 18)):
        S.append(f'<text x="16" y="{y + LH / 2 - 8 + k * 18}" font-size="14" font-weight="700" fill="#5b2a3c">{esc(t)}</text>')

def anchor(n, side):
    x, y = box(n)
    return {'r': (x + BW, y + BH / 2), 'l': (x, y + BH / 2), 't': (x + BW / 2, y), 'b': (x + BW / 2, y + BH)}[side]
def path(a, b, kind):
    la, ca = NODES[a][0], NODES[a][1]; lb, cb = NODES[b][0], NODES[b][1]
    if kind == 'back':
        x1, y1 = anchor(a, 't'); x2, y2 = anchor(b, 'b')
        my = TOP + la * LH + 6
        return f'M{x1 - 30},{y1} L{x1 - 30},{my} L{x2 + 20},{my} L{x2 + 20},{y2}', (x1 + x2) / 2, my - 4
    if la == lb and abs(cb - ca) > 1 and kind == 'money':
        x1, y1 = anchor(a, 'b'); x2, y2 = anchor(b, 'b'); yl = TOP + (la + 1) * LH - 8
        return f'M{x1},{y1} L{x1},{yl} L{x2},{yl} L{x2},{y2}', (x1 + x2) / 2, yl - 4
    if la == lb:
        (x1, y1), (x2, y2) = (anchor(a, 'r'), anchor(b, 'l')) if cb > ca else (anchor(a, 'l'), anchor(b, 'r'))
        return f'M{x1},{y1} L{x2},{y2}', (x1 + x2) / 2, y1 - 6
    if ca == cb:
        (x1, y1), (x2, y2) = (anchor(a, 'b'), anchor(b, 't')) if lb > la else (anchor(a, 't'), anchor(b, 'b'))
        return f'M{x1},{y1} L{x2},{y2}', x1 + 6, (y1 + y2) / 2
    x1, y1 = anchor(a, 'b' if lb > la else 't'); x2, y2 = anchor(b, 'l' if cb > ca else 'r')
    if abs(cb - ca) >= 1 and abs(lb - la) >= 1:
        return f'M{x1},{y1} L{x1},{y2} L{x2},{y2}', x1 + 6, y2 - 6
for a, b, kind, lab in EDGES:
    d, lx, ly = path(a, b, kind)
    col = {'flow': '#5b2a3c', 'money': '#2c6e8f', 'back': '#b3261e', 'data': '#7a7a7a'}[kind]
    dash = {'flow': '', 'money': ' stroke-dasharray="6 4"', 'back': ' stroke-dasharray="4 3"', 'data': ' stroke-dasharray="2 3"'}[kind]
    S.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{2 if kind == "flow" else 1.6}"{dash} marker-end="url(#a-{kind})"/>')
    anc = 'start'
    if lab: S.append(f'<text x="{lx}" y="{ly}" font-size="11" fill="{col}" font-style="italic" text-anchor="{anc}">{esc(lab)}</text>')
for n, (l, c, no, title, detail, st, sec) in NODES.items():
    x, y = box(n); fill, stroke, _ = ST[st]
    dash = ' stroke-dasharray="5 3"' if st == 'N' else ''
    S.append(f'<rect x="{x}" y="{y}" width="{BW}" height="{BH}" rx="9" fill="{fill}" stroke="{stroke}" stroke-width="1.8"{dash}/>')
    if no:
        S.append(f'<circle cx="{x + 2}" cy="{y + 2}" r="11" fill="#5b2a3c"/><text x="{x + 2}" y="{y + 6}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">{no}</text>')
    tl = wrap(title, 19)
    for k, t in enumerate(tl):
        S.append(f'<text x="{x + 10}" y="{y + 20 + k * 15}" font-size="12.5" font-weight="700" fill="#2a1a20">{esc(t)}</text>')
    for k, t in enumerate(wrap(detail, 25)[:4 if len(tl) == 1 else 3]):
        S.append(f'<text x="{x + 10}" y="{y + 22 + len(tl) * 15 + k * 12.5}" font-size="10.3" fill="#555">{esc(t)}</text>')
    S.append(f'<text x="{x + BW - 8}" y="{y + BH - 7}" font-size="10" fill="{stroke}" text-anchor="end" font-weight="600">{sec}</text>')

ly = TOP + len(LANES) * LH + 14
S.append(f'<rect x="{LW}" y="{ly}" width="{ncols * CW}" height="30" rx="6" fill="#efe6ea"/>')
S.append(f'<text x="{LW + ncols * CW / 2}" y="{ly + 20}" font-size="12.5" fill="#5b2a3c" text-anchor="middle" font-weight="600">Enter once: customer · job card · invoice · payment — allocation, material prep and hand-over tracking switched off (not deleted)</text>')
ly += 52
x = 24
for st in 'BPN':
    fill, stroke, lab = ST[st]
    dd = ' stroke-dasharray="5 3"' if st == 'N' else ''
    S.append(f'<rect x="{x}" y="{ly}" width="28" height="18" rx="4" fill="{fill}" stroke="{stroke}" stroke-width="1.6"{dd}/><text x="{x + 36}" y="{ly + 14}" font-size="12.5" fill="#333">{lab}</text>')
    x += 140
for kind, lab in [('flow', 'Next step'), ('money', 'Money / ledger entry'), ('data', 'Created automatically')]:
    col = {'flow': '#5b2a3c', 'money': '#2c6e8f', 'back': '#b3261e', 'data': '#7a7a7a'}[kind]
    dash = {'flow': '', 'money': ' stroke-dasharray="6 4"', 'back': ' stroke-dasharray="4 3"', 'data': ' stroke-dasharray="2 3"'}[kind]
    S.append(f'<path d="M{x},{ly + 9} L{x + 40},{ly + 9}" stroke="{col}" stroke-width="2"{dash} marker-end="url(#a-{kind})"/><text x="{x + 50}" y="{ly + 14}" font-size="12.5" fill="#333">{lab}</text>')
    x += 200
S.append(f'<text x="24" y="{ly + 44}" font-size="12" fill="#666">Status checked against the v4 build; CR-1 points CR1.n in docs/requirements/REQUIREMENTS-REGISTER.md</text>')
S.append('</svg>')
open(OUT, 'w').write('\n'.join(S))
print(OUT, W, H)
