# Builds the client-facing project tracker (xlsx) from register.py.
# Run: python3 docs/requirements/make_tracker.py  → docs/requirements/Tasmia-Studio-Project-Tracker.xlsx
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from register import R, MODULES, ACCEPT, LABEL, sortkey
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.comments import Comment

OUT = os.path.join(HERE, 'Tasmia-Studio-Project-Tracker.xlsx')
F = 'Arial'
PLUM = '5B2A3C'
def font(**k): return Font(name=F, **k)
HEAD = PatternFill('solid', fgColor=PLUM); INPUT = PatternFill('solid', fgColor='FFF2CC'); LIGHT = PatternFill('solid', fgColor='F4EEF1')
thin = Side(style='thin', color='D9CFD4'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='top'); CENTER = Alignment(horizontal='center', vertical='top', wrap_text=True)
STATUS = ['Built', 'Partly built', 'Not built', 'Needs clarification', 'Removed by client (CR-1)']
SCOL = {'Built': 'D8EFE0', 'Partly built': 'FCEBC8', 'Not built': 'EDEDED', 'Needs clarification': 'F9D6D3', 'Removed by client (CR-1)': 'DDD5DA'}
PRIORITY = {  # client §26
 'Data security': 'Critical', 'Orders & billing': 'Critical', 'Customers & CRM': 'Critical', 'Access & users': 'Critical',
 'Measurements': 'High', 'Garment file & design': 'High', 'Printing & export': 'High', 'Planners': 'High', 'Production & QC': 'High',
 'Outside work': 'High', 'Material prep': 'High', 'Materials inventory': 'High', 'Lining book': 'High', 'Salaries & supplier payments': 'High',
 'Customer payments': 'High', 'Cashbook': 'High', 'Communication, alterations & delivery': 'High',
 'Dashboard': 'High', 'Navigation & interface': 'High', 'Integration': 'High', 'Acceptance & rollout': 'Critical'}
SEC = dict(MODULES)

def header(ws, row, cols, widths):
    for i, (c, w) in enumerate(zip(cols, widths), 1):
        x = ws.cell(row, i, c); x.font = font(bold=True, color='FFFFFF', size=10); x.fill = HEAD; x.alignment = CENTER; x.border = BOX
        ws.column_dimensions[x.column_letter].width = w
def status_cf(ws, rng):
    for s, col in SCOL.items():
        ws.conditional_formatting.add(rng, CellIsRule(operator='equal', formula=[f'"{s}"'], fill=PatternFill('solid', fgColor=col)))

wb = Workbook()
# ------------------------------------------------------------------ Read me
ws = wb.active; ws.title = 'Read me'
ws.column_dimensions['A'].width = 3; ws.column_dimensions['B'].width = 28; ws.column_dimensions['C'].width = 96
ws['B2'] = 'Tasmia Designers · Studio software — project tracker'; ws['B2'].font = font(bold=True, size=16, color=PLUM)
ws['B3'] = 'Status of every point in the requirements document of 28-11-2026 and Change request 1 (22-12-2026), module by module. Checked against software version 4.'; ws['B3'].font = font(size=10, color='555555')
rows = [
 ('How to use', ''),
 ('Dashboard', 'Module-wise completeness, pending work and points waiting for your clarification, with charts. Updates automatically.'),
 ('Requirements', 'Every point of the requirements document (IDs follow its section numbers, e.g. 6.12 = section 6). Filter by module or status.'),
 ('Clarifications', 'Questions we need answered before building or changing those points.'),
 ('Acceptance tests', 'The 21 test scenarios from section 26, with current status. Tick "Verified by Tasmia" after you have tried each one.'),
 ('Feedback log', 'Any other comments, ideas or problems, one per row.'),
 ('', ''),
 ('Your inputs', 'Please write only in the YELLOW columns. Everything else is filled in by the development team.'),
 ('Status meanings', ''),
 ('Built', 'Works in the current version and can be tried in the demo.'),
 ('Partly built', 'Works, but something the document asks for is missing (see Notes).'),
 ('Not built', 'Not started yet.'),
 ('Needs clarification', 'We need your answer (see Clarifications) before building it.'),
 ('Removed by client (CR-1)', 'Taken out in your feedback of 22-12-2026. Hidden in the software (not deleted) and left out of % complete.'),
 ('CR1.n points', 'New points from your feedback of 22-12-2026 (job card, invoice, gender-wise measurements, manual pay, reports).'),
 ('% complete', '(Built + half of Partly built) ÷ active points (removed points not counted). It shows how much of the document is covered, not days of work left.'),
 ('', ''),
 ('Example of feedback', 'Requirements sheet, row 6.5 → Your decision: "Change needed"; Your feedback: "Alterations should have their own AL book starting at AL-101."'),
 ('Demo', 'Open the demo link, click "Load demo studio", sign in as Owner with PIN 1111.'),
]
r0 = 5
for i, (a, b) in enumerate(rows):
    ca, cb = ws.cell(r0 + i, 2, a), ws.cell(r0 + i, 3, b)
    ca.font = font(bold=True, size=10, color=PLUM if b == '' else '222222'); cb.font = font(size=10); cb.alignment = WRAP
    if a in SCOL: ca.fill = PatternFill('solid', fgColor=SCOL[a])
    if a == 'Your inputs': cb.fill = INPUT
ws.sheet_view.showGridLines = False

# ------------------------------------------------------------------ Requirements
wr = wb.create_sheet('Requirements')
cols = ['ID', 'Module', 'Client section', 'Requirement (from the document)', 'Status', 'Priority (§26)', 'PRD', 'Notes from development team', 'Question for Tasmia',
        'Your decision', 'Your feedback', 'Feedback date', 'Team response']
header(wr, 1, cols, [7, 22, 9, 58, 15, 11, 10, 46, 40, 16, 40, 13, 34])
RR = sorted(R, key=lambda x: sortkey(x['id']))
for i, x in enumerate(RR, 2):
    vals = [x['id'], x['mod'], (('CR-3' if x['id'].startswith('CR3') else 'CR-2' if x['id'].startswith('CR2') else 'CR-1') if x['id'].startswith('CR') else '§' + x['id'].split('.')[0]), x['req'], LABEL[x['st']], PRIORITY[x['mod']], x['prd'], x['note'], x['q'], None, None, None, None]
    for j, v in enumerate(vals, 1):
        c = wr.cell(i, j, v); c.font = font(size=9.5); c.alignment = WRAP; c.border = BOX
        if j >= 10 and j <= 12: c.fill = INPUT
    wr.cell(i, 12).number_format = 'DD-MM-YYYY'
nR = len(RR) + 1
status_cf(wr, f'E2:E{nR}')
wr.freeze_panes = 'E2'; wr.auto_filter.ref = f'A1:M{nR}'
dv = DataValidation(type='list', formula1='"Agree,Change needed,Not needed,Discuss"', allow_blank=True); wr.add_data_validation(dv); dv.add(f'J2:J{nR}')
dvs = DataValidation(type='list', formula1='"' + ','.join(STATUS) + '"', allow_blank=False); wr.add_data_validation(dvs); dvs.add(f'E2:E{nR}')
dvd = DataValidation(type='date', operator='greaterThan', formula1='45000', allow_blank=True); wr.add_data_validation(dvd); dvd.add(f'L2:L{nR}')

# ------------------------------------------------------------------ Dashboard
wd = wb.create_sheet('Dashboard', 1)
wd.sheet_view.showGridLines = False
wd['A1'] = 'Module-wise completeness'; wd['A1'].font = font(bold=True, size=15, color=PLUM)
wd['A2'] = 'Counts come from the Requirements sheet and update when a status changes.'; wd['A2'].font = font(size=9.5, color='666666')
dcols = ['Module', 'Client section', 'Priority (§26)', 'Active points', 'Built', 'Partly built', 'Not built', 'Needs clarification', 'Removed by client (CR-1)', '% complete', 'Pending (not fully built)', 'Questions open', 'Your feedback received']
header(wd, 4, dcols, [34, 12, 12, 9, 8, 10, 9, 13, 12, 11, 12, 11, 12])
for i, (m, sec) in enumerate(MODULES, 5):
    q = f'Requirements!$B$2:$B${nR},$A{i}'
    vals = [m, sec, PRIORITY[m], f'=COUNTIFS(Requirements!$B$2:$B${nR},$A{i})-I{i}']
    for k, s in enumerate(STATUS): vals.append(f'=COUNTIFS({q},Requirements!$E$2:$E${nR},"{s}")')
    vals += [f'=IF(D{i}=0,"removed",(E{i}+0.5*F{i})/D{i})', f'=F{i}+G{i}+H{i}', f'=COUNTIFS({q},Requirements!$I$2:$I${nR},"?*")', f'=COUNTIFS({q},Requirements!$K$2:$K${nR},"?*")']
    for j, v in enumerate(vals, 1):
        c = wd.cell(i, j, v); c.font = font(size=10); c.border = BOX; c.alignment = Alignment(vertical='center', wrap_text=j <= 2)
        if j >= 4: c.alignment = Alignment(horizontal='center', vertical='center')
    wd.cell(i, 10).number_format = '0%'
last = 4 + len(MODULES); t = last + 1
wd.cell(t, 1, 'Total').font = font(bold=True, size=10)
for j, L in zip(range(4, 14), 'DEFGHIJKLM'):
    c = wd.cell(t, j, f'=SUM({L}5:{L}{last})' if L != 'J' else f'=IF(D{t}=0,0,(E{t}+0.5*F{t})/D{t})')
    c.font = font(bold=True, size=10); c.alignment = Alignment(horizontal='center'); c.border = BOX; c.fill = LIGHT
wd.cell(t, 1).fill = LIGHT; wd.cell(t, 10).number_format = '0%'
for col, s in zip('EFGHI', STATUS):
    wd[f'{col}4'].fill = PatternFill('solid', fgColor={'Built': '2E7D4F', 'Partly built': 'B7791F', 'Not built': '7A7A7A', 'Needs clarification': 'B3261E', 'Removed by client (CR-1)': '8C6A78'}[s])
wd.conditional_formatting.add(f'J5:J{last}', CellIsRule(operator='greaterThanOrEqual', formula=['0.85'], fill=PatternFill('solid', fgColor='D8EFE0')))
wd.conditional_formatting.add(f'J5:J{last}', CellIsRule(operator='lessThan', formula=['0.6'], fill=PatternFill('solid', fgColor='F9D6D3')))
wd.conditional_formatting.add(f'J5:J{last}', CellIsRule(operator='between', formula=['0.6', '0.8499'], fill=PatternFill('solid', fgColor='FCEBC8')))
# headline KPIs
k = t + 2
for j, (lab, f, fmt) in enumerate([('Overall complete', f'=J{t}', '0%'), ('Active points', f'=D{t}', '0'), ('Built', f'=E{t}', '0'), ('Pending', f'=K{t}', '0'), ('Removed (CR-1)', f'=I{t}', '0')]):
    a = wd.cell(k, 1 + j * 2, lab); a.font = font(size=9, color='666666')
    b = wd.cell(k + 1, 1 + j * 2, f); b.font = font(bold=True, size=16, color=PLUM); b.number_format = fmt
# charts
ch = BarChart(); ch.type = 'bar'; ch.grouping = 'stacked'; ch.overlap = 100; ch.title = 'Points by status, per module'
ch.add_data(Reference(wd, min_col=5, max_col=8, min_row=4, max_row=last), titles_from_data=True)
ch.set_categories(Reference(wd, min_col=1, min_row=5, max_row=last))
for s, col in zip(ch.series, ['2E7D4F', 'E0A43A', 'A6A6A6', 'C0392B']):
    s.graphicalProperties.solidFill = col; s.graphicalProperties.line.solidFill = col
ch.y_axis.title = 'Points'; ch.x_axis.scaling.orientation = 'maxMin'; ch.x_axis.tickLblSkip = 1; ch.height = 15; ch.width = 22
ch.roundedCorners = False; ch.legend.position = 'b'; ch.legend.overlay = False; ch.title.overlay = False; ch.x_axis.delete = False; ch.y_axis.delete = False; ch.y_axis.title.overlay = False
wd.add_chart(ch, f'A{k + 4}')
c2 = BarChart(); c2.type = 'bar'; c2.title = '% complete per module'
c2.add_data(Reference(wd, min_col=10, min_row=4, max_row=last), titles_from_data=True)
c2.set_categories(Reference(wd, min_col=1, min_row=5, max_row=last))
c2.series[0].graphicalProperties.solidFill = PLUM; c2.y_axis.number_format = '0%'; c2.y_axis.scaling.min = 0; c2.y_axis.scaling.max = 1
c2.x_axis.scaling.orientation = 'maxMin'; c2.x_axis.tickLblSkip = 1; c2.height = 15; c2.width = 16; c2.legend = None
c2.dataLabels = DataLabelList(); c2.dataLabels.showVal = True; c2.dataLabels.showSerName = False; c2.dataLabels.showCatName = False; c2.dataLabels.showLegendKey = False; c2.dataLabels.showPercent = False
c2.roundedCorners = False; c2.title.overlay = False; c2.x_axis.delete = False; c2.y_axis.delete = False
wd.add_chart(c2, f'G{k + 4}')
wd.freeze_panes = 'B5'

# ------------------------------------------------------------------ Clarifications
wq = wb.create_sheet('Clarifications')
header(wq, 1, ['#', 'ID', 'Module', 'Requirement', 'Question for Tasmia', 'Current status', 'Your answer', 'Answered by', 'Answered on', 'Team follow-up'], [5, 7, 22, 44, 52, 15, 46, 14, 12, 30])
Q = [x for x in RR if x['q']]
for i, x in enumerate(Q, 2):
    for j, v in enumerate([i - 1, x['id'], x['mod'], x['req'], x['q'], LABEL[x['st']], None, None, None, None], 1):
        c = wq.cell(i, j, v); c.font = font(size=9.5); c.alignment = WRAP; c.border = BOX
        if 7 <= j <= 9: c.fill = INPUT
    wq.cell(i, 9).number_format = 'DD-MM-YYYY'
status_cf(wq, f'F2:F{len(Q) + 1}'); wq.freeze_panes = 'C2'

# ------------------------------------------------------------------ Acceptance
wa = wb.create_sheet('Acceptance tests')
header(wa, 1, ['#', 'Test scenario (§26)', 'Expected result', 'Status', 'How it was checked / what is missing', 'Verified by Tasmia', 'Your comment', 'Date'], [5, 30, 40, 15, 50, 14, 44, 12])
for i, (a, b, s, e) in enumerate(ACCEPT, 2):
    for j, v in enumerate([i - 1, a, b, LABEL[s], e, None, None, None], 1):
        c = wa.cell(i, j, v); c.font = font(size=9.5); c.alignment = WRAP; c.border = BOX
        if j >= 6: c.fill = INPUT
    wa.cell(i, 8).number_format = 'DD-MM-YYYY'
nA = len(ACCEPT) + 1
status_cf(wa, f'D2:D{nA}')
dva = DataValidation(type='list', formula1='"Yes,No,Partly"', allow_blank=True); wa.add_data_validation(dva); dva.add(f'F2:F{nA}')
wa.cell(nA + 2, 2, 'Passing on the demo').font = font(bold=True, size=10)
wa.cell(nA + 2, 4, f'=COUNTIF(D2:D{nA},"Built")&" of "&COUNTA(B2:B{nA})').font = font(bold=True, size=10)
wa.cell(nA + 3, 2, 'Verified by Tasmia').font = font(bold=True, size=10)
wa.cell(nA + 3, 4, f'=COUNTIF(F2:F{nA},"Yes")&" of "&COUNTA(B2:B{nA})').font = font(bold=True, size=10)
wa.freeze_panes = 'C2'

# ------------------------------------------------------------------ Feedback log
wf = wb.create_sheet('Feedback log')
header(wf, 1, ['#', 'Date', 'From', 'Module', 'Feedback / issue / idea', 'Importance', 'Team response', 'Status', 'Closed on'], [5, 12, 16, 26, 60, 12, 44, 13, 12])
mods = [m for m, _ in MODULES]
wf.cell(2, 1, 1); wf.cell(2, 2, '=DATE(2026,12,15)'); wf.cell(2, 3, 'Example'); wf.cell(2, 4, 'Orders & billing')
wf.cell(2, 5, 'Example row — please replace: "On the bill, show the trial date under the delivery date."'); wf.cell(2, 6, 'Medium'); wf.cell(2, 8, 'Open')
for r in range(2, 102):
    for j in range(1, 10):
        c = wf.cell(r, j); c.font = font(size=9.5, italic=(r == 2), color='888888' if r == 2 else '000000'); c.alignment = WRAP; c.border = BOX
        if j <= 6: c.fill = INPUT
    wf.cell(r, 2).number_format = 'DD-MM-YYYY'; wf.cell(r, 9).number_format = 'DD-MM-YYYY'
    if r > 2: wf.cell(r, 1, f'=IF(E{r}="","",ROW()-1)')
dvm = DataValidation(type='list', formula1="=Dashboard!$A$5:$A$" + str(last), allow_blank=True); wf.add_data_validation(dvm); dvm.add('D2:D101')
dvi = DataValidation(type='list', formula1='"High,Medium,Low"', allow_blank=True); wf.add_data_validation(dvi); dvi.add('F2:F101')
dvs2 = DataValidation(type='list', formula1='"Open,In progress,Done,Not planned"', allow_blank=True); wf.add_data_validation(dvs2); dvs2.add('H2:H101')
wf.freeze_panes = 'A2'

for s in wb.worksheets:
    s.page_setup.orientation = 'landscape'; s.page_setup.paperSize = s.PAPERSIZE_A4
    s.sheet_properties.pageSetUpPr.fitToPage = True; s.page_setup.fitToWidth = 1; s.page_setup.fitToHeight = 0
    s.print_options.gridLines = False
for s in wb.worksheets: s.sheet_properties.tabColor = PLUM if s.title in ('Dashboard', 'Read me') else 'C9A8B6'
wb.save(OUT); print(OUT)
