# Requirements register: every point of the client document (28-11-2026) with its build status
# and the PRD that covers it. Single source for REQUIREMENTS-REGISTER.md and the client tracker (xlsx).
#
# Status:  B = Built   P = Partly built   N = Not built   Q = Needs client clarification before building
# PRD:     existing PRD id, or "new 07.3" = PRD to be added in the calibration pass
# Checked against the v4 build (main @ e296c81) on 2026-12-15.

MODULES = [  # tracker module, client sections it covers
 ('Access & users', '§2'), ('Navigation & interface', '§3'), ('Dashboard', '§4'), ('Customers & CRM', '§5, §11'),
 ('Orders & billing', '§6, §7'), ('Garment file & design', '§8, §10'), ('Measurements', '§9'), ('Planners', '§12'),
 ('Material prep', '§13'), ('Production & QC', '§14, §16'), ('Outside work', '§15'), ('Communication, alterations & delivery', '§17'),
 ('Materials inventory', '§18'), ('Lining book', '§19'), ('Customer payments', '§20'), ('Salaries & supplier payments', '§21'),
 ('Cashbook', '§22'), ('Printing & export', '§23'), ('Integration', '§24'), ('Data security', '§25'), ('Acceptance & rollout', '§26, §27'),
]

R = []
def r(id, mod, req, st, prd, note='', q=''):
    R.append(dict(id=id, mod=mod, req=req, st=st, prd=prd, note=note, q=q))

M = 'Access & users'
r('2.1', M, 'Only Owner, Manager and Studio employees use the software', 'B', '02.1', 'Built-in roles Owner, Manager, Studio employee (+ Accounts).')
r('2.2', M, 'Owner: full access. Manager: full operations + authorised finance. Employees: by assigned responsibility', 'B', '02.1', 'Module-wise permissions on roles.')
r('2.3', M, 'Masters, karigars and artisans do not use the software; no separate apps for them', 'B', '07.1', 'Employees record everything; masters keep physical diaries.')
r('2.4', M, 'Employees keep all digital allocation, receiving, production and payment records', 'B', '07.1')
r('2.5', M, 'Printable job cards, measurement sheets and design instructions support physical diaries', 'P', '05.2', 'Job card and measurement sheet print; job card does not yet include fabric photos and approved design (see 14.4).')
r('2.6', M, 'Owner controls access to salaries, supplier costs, profitability, discounts, transaction edits, admin settings', 'B', '02.1', 'Sensitive permissions: payroll, salaries, costs, vendors.pay, discounts, txedit, config, users.')

M = 'Navigation & interface'
r('3.1', M, 'Main modules: Dashboard, Orders & Billing, Customers, Planners, Production, Outside Work, Materials, Accounts; reports/settings separate', 'B', 'new 01.2', 'v4 menu follows this order.')
r('3.2', M, 'Clean layouts, visible action buttons, minimum scrolling, expandable sections', 'P', 'new 01.2', 'New v4 screens follow this; some v3 screens (garment workflow, Configurator) are still dense.')
r('3.3', M, 'Editable dropdown menus', 'P', 'new 11.3', 'Locations, expense heads, lining types, stages are editable; not every list is.')
r('3.4', M, 'Automatic calculations', 'B', '04.2', 'Bills, balances, wages, cashbook.')
r('3.5', M, 'Quick photograph uploading', 'P', 'new 05.5', 'Design, trials and garment photos upload; fabric, belongings and outward slips have no photo yet.')
r('3.6', M, 'Draft-saving functionality', 'N', 'new 01.2', 'A new bill is lost if the page is closed before saving.')
r('3.7', M, 'Mobile, tablet and desktop compatibility', 'B', 'new 01.2', 'Tested at 390 px and 1440 px.')
r('3.8', M, 'Fields shown according to garment/activity; only essential fields mandatory', 'P', 'new 01.2', 'Measurements and specs follow the garment template; liking/style is mandatory on every garment.', 'Is "liking / style" mandatory for every garment, or only for blouses?')

M = 'Dashboard'
r('4.1', M, 'Deliveries: today, tomorrow and upcoming', 'B', '01.1')
r('4.2', M, 'Work allocation: blouse and suit assignments due', 'B', '01.1')
r('4.3', M, 'Material preparation: pending linings, fabrics, accessories', 'B', '01.1')
r('4.4', M, 'Pre-production: pending paper cutting, embroidery, dyeing', 'B', '01.1')
r('4.5', M, 'Outside work: to dispatch, to receive, overdue', 'B', '01.1')
r('4.6', M, 'Production: master-wise pending and completed', 'B', '01.1')
r('4.7', M, 'Completion: master submissions, QC, packing', 'B', '01.1')
r('4.8', M, 'Customer service: customers to inform, trials, alterations', 'B', '01.1')
r('4.9', M, 'Finance: payment follow-ups and scheduled payments', 'P', '01.1', 'Outstanding bills shown; no scheduled-payment (promise-to-pay) date yet.', 'What is a "scheduled payment" — a date the customer promised to pay, or payments the studio must make?')
r('4.10', M, 'Materials: low stock and purchase requirements', 'B', '01.1')
r('4.11', M, 'Each indicator opens its detailed list (counts match)', 'B', '01.1', 'Automated check t10.py.')
r('4.12', M, 'Quick actions: new bill, customer search, payment entry, work allocation, outside receiving', 'P', '01.1', 'New BL/ST bill, search, record payment and allocate exist; outside receiving is not a dashboard button yet.')
r('4.13', M, 'Detailed analytics stays in the owner reports section', 'B', '10.1')

M = 'Customers & CRM'
r('5.1', M, 'Permanent customer record: name, contact numbers, WhatsApp, address', 'B', '03.1')
r('5.2', M, 'Family profiles; billing under primary customer, measurements and garments per member', 'B', '03.1')
r('5.3', M, 'Order history: current, completed, previous', 'B', '03.1')
r('5.4', M, 'Dated measurement sets and fitting preferences', 'B', '05.3')
r('5.5', M, 'Design history: approved sketches, photos, specifications', 'B', 'new 05.5', 'Per garment; visible from the customer profile.')
r('5.6', M, 'Alteration history: fitting issues and corrections', 'B', 'new 07.3', 'Trial rounds with alteration lines are kept.')
r('5.7', M, 'Customer belongings received and returned', 'B', '03.3')
r('5.8', M, 'Financial history: bills, payments, credits, outstanding', 'B', '09.1')
r('5.9', M, 'Communication history: telephone calls, WhatsApp, follow-ups', 'P', 'new 03.4', 'WhatsApp messages are logged; telephone calls and follow-up dates are not.')
r('5.10', M, 'Important notes: permanent preferences and instructions', 'P', '03.1', 'A customer notes field exists; not shown prominently on new bills.')
r('5.11', M, 'Prevent duplicate customer profiles', 'B', '03.1', 'Name + mobile (+ DOB) blocked; near matches warned.')
r('5.12', M, 'Search: full or partial name', 'B', '03.2')
r('5.13', M, 'Search: primary or alternate number', 'B', '03.2', 'Current, WhatsApp and old numbers.')
r('5.14', M, 'Search: family member name', 'B', '03.2')
r('5.15', M, 'Search: bill number or garment ID', 'B', '03.2')
r('5.16', M, 'Search: garment description, category or fabric colour', 'B', '03.2')
r('5.17', M, 'Search: order date, delivery date or date range', 'N', '03.2', 'No date or date-range search yet.')
r('5.18', M, 'Search: master or artisan name', 'B', '03.2')
r('5.19', M, 'Search: payment amount, date, method or transaction reference', 'P', '03.2', 'Amount, date and reference work; payment method is not searchable.')
r('5.20', M, 'Completed and delivered orders stay accessible for years', 'B', '03.2')
r('5.21', M, 'History retained according to access and a data-retention policy', 'Q', '11.2', 'Nothing is deleted today.', 'What retention policy does the studio want (keep everything, or archive after N years)?')

M = 'Orders & billing'
r('6.1', M, 'Separate blouse (BL) bill numbering and register', 'B', '04.1', 'Continues from BL-2026.')
r('6.2', M, 'Separate suit (ST) bill numbering and register', 'B', '04.1', 'Continues from ST-1201.')
r('6.3', M, 'Multiple garments under one bill', 'B', '04.1')
r('6.4', M, 'Multiple bills under one customer account', 'B', '09.1')
r('6.5', M, 'Standalone alteration orders (and service orders)', 'B', '04.1', 'Bill types: order, alteration, service.', 'Should alteration / service orders have their own bill book, or stay in BL / ST?')
r('6.6', M, 'No repeated entry of customer details across BL and ST bills', 'B', '04.1')
r('6.7', M, 'Garment categories: blouse, suit, top, bottom, kurti, pants, Patiala, Anarkali, lehenga, jacket, one-piece, frock, gown, petticoat, dupatta, kurta, Modi jacket, Jodhpuri, sherwani…', 'P', 'new 11.3', '9 article types are set up (blouse, top/kurti, bottom, suit, lehenga, kurta, trouser, sherwani, saree finishing); the rest need adding.', 'Please confirm the measurement chart and charges for each extra category (from the Drive folder, §27).')
r('6.8', M, 'Authorised users can add categories', 'B', 'new 11.3', 'Configurator → new garment type.')
r('6.9', M, 'Charge categories: stitching, embroidery, fabrics, supporting materials, decorative, saree services, dupatta services, external services, alterations, additional (delivery, misc.)', 'P', '04.2', 'Rate master covers stitching, embroidery, handwork, dyeing, fall & picco, drywash, pressing, alteration, tassels, materials; no delivery charge, dupatta services, joints/net or polishing presets yet.')
r('6.10', M, 'Other / custom charge with description, quantity, rate, amount', 'B', '04.2')
r('6.11', M, 'Frequently used charges as editable presets, not fixed prices', 'B', '04.2 / 11.1')
r('6.12', M, 'Bill layout per the illustrative format (charge columns, summary, payment details, notes, thank-you)', 'B', '04.3')
r('6.13', M, 'Automatic totals, quantity rates, discounts, taxes, advances, balances', 'B', '04.2')
r('6.14', M, 'Add garments to an existing order', 'B', '04.4')
r('6.15', M, 'Add or modify service charges after booking', 'B', '04.4', 'Reason required once issued.')
r('6.16', M, 'Add paid or free alterations to a bill', 'P', '04.4', 'Possible as a charge line (rate 0 for free); no dedicated "free alteration" option.')
r('6.17', M, 'Record additional advances', 'B', '09.1')
r('6.18', M, 'Change individual garment delivery dates', 'B', '06.2', 'Reason recorded; original promised date kept.')
r('6.19', M, 'Apply authorised discounts', 'B', '04.2', 'Needs the discounts permission.')
r('6.20', M, 'Cancel items with a documented reason', 'B', '04.4')
r('6.21', M, 'Original bills and payments stay available; revised bills generated', 'B', '04.3', 'Versions BL-xxxx, -R1, -R2.')

r('7.1', M, 'E-bill PDF: branding, customer, bill category/number/date, items, charges & qty, totals & discounts, advance & method, balance', 'B', '04.3')
r('7.2', M, 'E-bill PDF: promised delivery date, customer belongings received, studio terms', 'B', '04.3')
r('7.3', M, 'Preview bill before issuing', 'P', '04.3', 'Works, but the on-screen preview title says INVOICE while the PDF says BLOUSE / SUIT BILL.')
r('7.4', M, 'Print bill and download PDF', 'B', '04.3')
r('7.5', M, 'Send on WhatsApp to the registered number', 'P', '04.3', 'Downloads the PDF and opens WhatsApp; the user attaches the file. Fully automatic sending needs the WhatsApp Business API (paid).', 'Is the one-tap manual send acceptable, or is automatic sending via WhatsApp Business API wanted (monthly cost)?')
r('7.6', M, 'Send updated bill', 'B', '04.3')
r('7.7', M, 'Retrieve previous bill versions', 'B', '04.3')

M = 'Garment file & design'
r('8.1', M, 'Identification: customer, bill number, description', 'B', '05.1')
r('8.2', M, 'Fabric: source, colour, photograph, quantity, condition', 'P', '05.1', 'Source, colour, quantity, condition per part; no fabric photo.')
r('8.3', M, 'Measurements: selected set and fitting instructions', 'B', '05.3')
r('8.4', M, 'Design specifications: approved sketch, photos, technical details', 'B', 'new 05.5')
r('8.5', M, 'Material requirements: linings, trims, cups, accessories', 'B', '05.4')
r('8.6', M, 'Production: assigned master, stages, deadlines', 'B', '05.1')
r('8.7', M, 'Outside work: artisan and outward/inward records', 'B', '05.1')
r('8.8', M, 'Physical location of garment or bundle', 'B', '05.1')
r('8.9', M, 'Trials and alterations: fitting observations and corrections', 'B', 'new 07.3')
r('8.10', M, 'Completion: master submission, QC, packing', 'P', '07.2', 'Shown in the garment file; the old QC tab and the new QC screen both exist and need merging.')
r('8.11', M, 'Delivery: collection, dispatch, delivery information', 'P', 'new 07.4', 'Collection recorded; home dispatch details are not.')
r('8.12', M, 'Billing: garment charges and bill', 'B', '05.1')
r('8.13', M, 'History of activities and changes', 'B', '05.1')
r('8.14', M, 'Key information on top, the rest in expandable sections', 'B', '05.1')

r('10.1', M, 'Draw designs digitally', 'B', 'new 05.5', 'Sketch pad on front/back stencils.')
r('10.2', M, 'Photograph handwritten sketches; upload multiple reference photos', 'B', 'new 05.5')
r('10.3', M, 'Specifications: neckline, sleeves, pattern, opening, padding, lining, embroidery, border, motif, dori, hangings, finishing', 'B', 'new 05.5', 'Per garment template; editable in Configurator.')
r('10.4', M, 'Fabric source: customer / Tasmia / purchased for the order', 'B', '05.1')
r('10.5', M, 'Fabric components recorded separately (blouse, top, bottom, dupatta…)', 'B', '05.1')
r('10.6', M, 'Instructions in 10 categories', 'B', '05.2')
r('10.7', M, 'Critical instructions appear on garment records and job cards', 'B', '05.2')
r('10.8', M, 'Internal instructions separate from customer-facing information', 'B', '05.2')

M = 'Measurements'
r('9.1', M, 'Method A: illustrated entry (terms, positions, front/back, fields, units, explanations)', 'B', '05.3')
r('9.2', M, "Method B: Tasmia's measurement chart in compact table, original names and order", 'B', '05.3', 'Blouse 24, Top 25, Bottom 20, Mens 25 from the supplied charts.')
r('9.3', M, 'Both methods use the same data; switching keeps values', 'B', '05.3')
r('9.4', M, 'Garment-specific templates; separate top and bottom', 'B', '05.3')
r('9.5', M, 'Measurement dates and source (who took them)', 'B', '05.3')
r('9.6', M, 'Previous vs current comparison', 'B', '05.3')
r('9.7', M, 'Per family member records', 'B', '05.3')

M = 'Customers & CRM'
r('11.1', M, 'Belongings: item, quantity, purpose, date received, condition, location, holder', 'B', '03.3')
r('11.2', M, 'Belongings: photograph', 'N', '03.3', 'No photo on belongings yet.')
r('11.3', M, 'Belongings: related bill and garment', 'P', '03.3', 'Linked to the bill, not to a specific garment.')
r('11.4', M, 'Belongings: return status, date and employee confirming', 'B', '03.3')
r('11.5', M, 'Kept separate from chargeable garments', 'B', '03.3')
r('11.6', M, 'Shown on customer acknowledgement (bill) and packing checklist', 'P', '03.3', 'On the bill; not on a packing checklist yet.')
r('11.7', M, 'Warning at final delivery if anything is unreturned', 'B', '03.3')
r('11.8', M, 'Partial return', 'B', '03.3')
r('11.9', M, 'One belongings register (no duplicate lists)', 'Q', '03.3', 'The older "customer materials" list still exists beside the new belongings register.', 'Can the old "customer materials" list be merged into the belongings register?')

M = 'Planners'
r('12.1', M, 'Three planners: delivery, blouse allocation, suit allocation', 'B', '06.1 / 06.2')
r('12.2', M, 'Allocation date = delivery − 6 days', 'B', '06.2', 'Skips studio-off days; lead time is a setting.')
r('12.3', M, 'Planner entries generated automatically from the delivery date', 'B', '06.2')
r('12.4', M, 'Planner shows customer, bill no., contact, garment, qty, master, allocation date, delivery date, pending materials, outside work status, important instructions', 'P', '06.2', 'Contact number, outside-work status and instructions are not on the cards yet.')
r('12.5', M, 'Manual date changes for complex garments', 'B', '06.2')
r('12.6', M, 'Studio holidays considered', 'B', '06.2')
r('12.7', M, 'Urgent and same-day orders', 'P', '06.2', 'Urgent flag exists; a same-day order lands as an overdue allocation rather than an explicit same-day lane.', 'How should a same-day order appear: its own "today / urgent" lane on the board?')
r('12.8', M, 'Specific delivery times', 'B', '04.1')
r('12.9', M, 'Postponed deliveries keep the original promised date', 'B', '06.2')
r('12.10', M, 'Individual garment deadlines', 'B', '06.2')
r('12.11', M, 'Garments added after booking join the planners', 'B', '04.4')
r('12.12', M, 'Filters: date, master, garment, status', 'P', '06.2', 'Week (date), master and status filters; no garment-type filter.')

M = 'Material prep'
r('13.1', M, 'Checklist per garment: fabric, lining, cups/padding, piping/trims, hooks/buttons/zips, dori/hangings, accessories', 'B', '05.4', 'From the article template.')
r('13.2', M, 'Statuses: required, available, to purchase, swatch given, received, in bundle', 'B', '05.4')
r('13.3', M, 'Pre-stitching (paper cutting, khaka, embroidery, dyeing, fabric purchase) scheduled before allocation', 'P', '05.4', 'Paper, embroidery, handwork and dyeing steps exist; fabric purchase is not a scheduled step.')
r('13.4', M, 'Pre-stitching requirements created automatically from confirmed specs', 'P', '05.4', 'Created from the article template, not from the specification answers.', 'Which specification answers should create a task (e.g. "embroidery: yes" → embroidery step)?')
r('13.5', M, 'Warnings for incomplete activities', 'B', '05.4')
r('13.6', M, 'Bundle labels: customer, bill, garment, allocation date, delivery date, master, instructions', 'B', '05.4')
r('13.7', M, 'Bundle location and readiness visible', 'B', '05.1')

M = 'Production & QC'
r('14.1', M, 'Master register: name & specialisation, garments, customer/bill, allocation date, expected completion, pending, completed/submitted, corrections', 'B', '07.1')
r('14.2', M, 'Manager controls allocation; bulk allocation', 'B', '06.2')
r('14.3', M, 'Cutting masters separate from stitching karigars', 'B', '07.1')
r('14.4', M, 'Job card: measurements, fabric photos, approved designs, cutting & stitching instructions, deadlines', 'P', '05.2', 'Measurements, instructions, steps and dates print; fabric photos and design sketch are not on the new job card.')
r('14.5', M, 'Standard blouse workflow (order → … → delivery)', 'P', '07.1', 'Steps exist; outside hemming / hook-and-eye and customer-notification steps are not in the default blouse flow.')
r('14.6', M, 'Standard suit workflow', 'B', '07.1')
r('14.7', M, 'Service-only workflow (receive → service → receive back → QC → pack → notify → deliver)', 'P', '07.1', 'Service bills exist; QC and packing apply only once received back from the vendor.')
r('14.8', M, 'Stages optional, configurable, repeatable; no unnecessary updates', 'B', '07.1')

r('16.1', M, 'Master handover record: master, customer/bill, garment & qty, date & time, receiving employee, condition, notes', 'B', '07.2')
r('16.2', M, 'Submission does not mean ready', 'B', '07.2')
r('16.3', M, 'QC checklist: design, fabric/colour, measurements, neckline/sleeves, embroidery placement, stitching, hemming/fasteners, dori/hangings, pressing, special instructions', 'P', '07.2', 'Checklist is set in Settings and used in the garment file; the new QC screen records pass/fail with notes only.')
r('16.4', M, 'Failed QC reassigned with instructions and deadline', 'B', '07.2')
r('16.5', M, 'Packing verifies garments, billed services, accessories, samples, belongings, remaining fabric, bill copy', 'P', '07.2', 'Packing records pressed and tag only.')
r('16.6', M, 'Package number and storage location', 'B', '07.2')
r('16.7', M, 'Partial packing when only some garments are ready', 'B', '07.2', 'Each garment is packed on its own.')

M = 'Outside work'
r('15.1', M, 'Fixed provider auto-selected for drywash/steam press and fall & pico', 'B', '08.1')
r('15.2', M, 'Handwork / embroidery: choose from 3–4 artisans via dropdown; defaults editable', 'B', '08.1')
r('15.3', M, 'Outward record: customer & bill, garment, service, provider, qty, dates, agreed charges, responsible employee', 'B', '08.1')
r('15.4', M, 'Outward record: design references & photos, paper cutting, reference belongings, special instructions', 'N', '08.1', 'Not on the outward slip yet.')
r('15.5', M, 'Inward record: date, qty received, pending, condition, actual charges, receiving employee', 'B', '08.1')
r('15.6', M, 'Inward record: completion status, corrections required, current location', 'P', '08.1', 'Location set automatically; corrections are only a condition value.')
r('15.7', M, 'Bulk dispatch across customers; partial receiving keeps the rest pending', 'B', '08.1')
r('15.8', M, 'Register per provider; one consolidated register with service filters', 'P', '08.1', 'One register per provider; no service filter inside it.')
r('15.9', M, 'Pending requirement kept distinct from physically dispatched', 'B', '08.1')

M = 'Communication, alterations & delivery'
r('17.1', M, 'Editable WhatsApp templates: confirmation, trial reminder, ready, delivery change, alteration done, payment reminder, home delivery', 'P', 'new 03.4', 'Editable presets exist for confirmation, trial reminder, delay / delivery change, ready, payment reminder; alteration-completed and home-delivery templates still to add.')
r('17.2', M, 'Telephone call records', 'N', 'new 03.4')
r('17.3', M, 'Communication history: date, employee, customer response, follow-up date', 'P', 'new 03.4', 'Date and employee logged; no customer response or follow-up date.')
r('17.4', M, 'Minor alteration: immediate correction', 'B', 'new 07.3')
r('17.5', M, 'Major alteration with scheduled completion date', 'B', 'new 07.3')
r('17.6', M, 'Repeat alteration: extra trial and correction record', 'B', 'new 07.3', 'Trial rounds.')
r('17.7', M, 'Standalone alteration as a separate service order', 'B', '04.1')
r('17.8', M, 'Old garment added to an existing bill', 'B', '04.4')
r('17.9', M, 'Free alteration recorded at zero charge; paid alteration adds charges', 'P', 'new 07.3', 'Charge line can be added; no free/paid switch on the alteration itself.')
r('17.10', M, 'Outside alteration linked to the outside-work register', 'P', 'new 07.3', 'Works if an outside step is added; not offered from the alteration screen.')
r('17.11', M, 'Each alteration: garment, fitting issue, instructions, assigned person, expected and actual completion, charges; history kept', 'P', 'new 07.3', 'Charges per alteration missing.')
r('17.12', M, 'Complete and partial deliveries', 'B', 'new 07.4')
r('17.13', M, 'Studio collection', 'B', 'new 07.4')
r('17.14', M, 'Home delivery (Porter or other): address, contact, booking ref, dispatch, charges, receiving confirmation', 'N', 'new 07.4', 'Porter integration is optional per the client.')
r('17.15', M, 'Delivery before/after payment, with authorised outstanding', 'P', 'new 07.4', 'Delivery is allowed with a balance; no "authorised by" record.', 'Who may authorise delivery with an outstanding balance?')
r('17.16', M, 'Delivery status and payment status independent', 'B', 'new 07.4')

M = 'Materials inventory'
r('18.1', M, 'Categories: lining/interlining, padding, stitching materials, fasteners, trims, decorative, embroidery materials, saree materials, packing', 'P', 'new 12.1', 'Categories editable; not all nine pre-set.')
r('18.2', M, 'Stock register: name, category, colour, size, spec, opening, purchased, issued, returns, wastage, available, rate, supplier', 'P', 'new 12.1', 'Name, category, unit, rate, reorder level, location and movements exist; colour/size/spec, returns and wastage do not.')
r('18.3', M, 'Units: metres, pieces, pairs, sets, packets, reels, cones, grams, custom; decimals', 'B', 'new 12.1', 'Unit is free text; decimals allowed.')
r('18.4', M, 'Purchases update stock and supplier account', 'P', 'new 12.1', 'Stock updates; supplier account does not.')
r('18.5', M, 'Garment-wise consumption for expensive items; bulk consumption for common items', 'P', 'new 12.1', 'Garment-wise issue exists; no bulk consumption entry.')
r('18.6', M, 'Minimum stock levels and reminders', 'B', 'new 12.1', 'Reorder level → dashboard Materials tile.')
r('18.7', M, 'Customer-owned materials separate from studio stock', 'B', 'new 12.1')
r('18.8', M, 'Retail inventory out of scope', 'B', 'new 12.1')

M = 'Lining book'
r('19.1', M, 'Lining requirement: customer, bill, garment, type, colour, estimated qty, swatch date, supplier, receiving date, actual metres', 'P', 'new 12.2', 'Garment link gives customer & bill; estimated quantity not captured on entry.')
r('19.2', M, 'Bulk swatch collection and bulk receiving', 'N', 'new 12.2')
r('19.3', M, "Metres × rate calculated; types follow Tasmia's lining book", 'P', 'new 12.2', 'Calculation built; types A/B/C are placeholders.', "Please share the actual lining types and rates from the studio's lining book.")
r('19.4', M, 'Historical rates unchanged when new rates are introduced', 'B', 'new 12.2', 'Rate is stored on each entry.')
r('19.5', M, 'Monthly statement: type & colour-wise quantities, total metres, rates, value', 'P', 'new 12.2', 'Lists entries and totals; no type/colour summary.')
r('19.6', M, 'Monthly statement: previous outstanding, returns/adjustments, advances, paid, balance', 'N', 'new 09.4')
r('19.7', M, 'Monthly payments: cash, bank, partial, carried forward', 'N', 'new 09.4')
r('19.8', M, 'Lining register, stock and supplier account interconnected', 'N', 'new 12.2')

M = 'Customer payments'
r('20.1', M, 'Orders with or without advance; multiple advances and instalments; partial and full', 'B', '09.1')
r('20.2', M, 'Payments before or after delivery', 'B', '09.1')
r('20.3', M, 'Payments against multiple bills and previous outstanding', 'B', '09.1')
r('20.4', M, 'Customer credits and refunds', 'B', '09.1')
r('20.5', M, 'Methods: cash, UPI, card, cheque, bank transfer', 'B', '09.1', 'Transaction number required for non-cash.')
r('20.6', M, 'Mixed payment methods in one receipt', 'P', '09.1', 'Record two entries (e.g. cash + UPI); not one split receipt.')
r('20.7', M, 'Consolidated customer ledger in the sample format', 'B', '09.1')
r('20.8', M, 'Select several BL/ST bills and allocate one receipt manually; balances update without duplicate entries', 'B', '09.1', 'Automated check t12.py.')

M = 'Salaries & supplier payments'
r('21.1', M, 'Masters weekly; studio employees monthly', 'B', '09.2')
r('21.2', M, 'Weekly master register: salary, period, previous outstanding, advances, additions, deductions, net, paid, balance', 'P', '09.2', 'All except carried-forward previous outstanding.')
r('21.3', M, 'Masters paid on fixed weekly salary or on work done', 'Q', '09.2', 'Built as work done × rate (e.g. 200 pcs × ₹200); fixed weekly salary also possible.', 'The client document says "weekly salary"; the owner said work-done × rate. Which applies to each master?')
r('21.4', M, 'Split payment: part cash, part bank', 'B', '09.2', 'Pay a run in parts with different modes.')
r('21.5', M, 'Advances adjusted without being counted twice', 'B', '09.2')
r('21.6', M, 'Monthly employee register: designation, salary, period, advances, incentives, deductions, method, date, outstanding', 'B', '09.2')
r('21.7', M, 'Salary information confidential', 'B', '02.1')
r('21.8', M, 'Artisan ledger: assigned work, agreed and actual charges, advances, payments, outstanding; pay several jobs together; no fixed dates', 'P', 'new 09.4', 'Vendor account with charges and payments exists (older screen); advances and pay-several-jobs need checking.')
r('21.9', M, 'Lining supplier monthly settlement', 'N', 'new 09.4')
r('21.10', M, 'Material suppliers: immediate or credit purchases', 'N', 'new 09.4')
r('21.11', M, 'Customer service charges and artisan costs kept separate', 'B', '08.1')

M = 'Cashbook'
r('22.1', M, 'All actual receipts and payments recorded automatically (customer, salaries, artisans, lining, materials, outside services, transport, refunds, expenses)', 'P', '09.3', 'Customer payments, wages, advances, vendor payments, refunds and expenses flow in; lining and material supplier payments do not exist yet.')
r('22.2', M, 'Each entry: date, category, description, amount, method, party, reference, employee, notes', 'B', '09.3')
r('22.3', M, 'Manual receipts and expenses', 'B', '09.3')
r('22.4', M, 'Unpaid expenses and liabilities kept apart from actual payments', 'N', '09.3', 'Only actual payments are recorded; no payables list.')
r('22.5', M, 'Cash ↔ bank transfers not counted as income or expense', 'B', '09.3')
r('22.6', M, 'Closing: opening = previous closing, cash received, paid, expected, counted, difference', 'B', '09.3')
r('22.7', M, 'Reconcile UPI, card and bank transfers', 'P', '09.3', 'Listed separately; no "verified" tick per mode.')
r('22.8', M, 'Cheques: received, issued, pending clearance', 'N', '09.3')
r('22.9', M, 'After closing, changes need authorisation and a reason', 'B', '09.3')

M = 'Printing & export'
r('23.1', M, 'Billing, payments, ledgers, measurement forms, job cards, bundle labels, planners, outward slips, lining statement, wages, cashbook: printable', 'B', '10.1')
r('23.2', M, 'Customer profile / order history, design sheets, master records, QC & packing records, delivery acknowledgement, stock registers, supplier ledgers: printable', 'P', '10.1', 'Several of these are on screen or CSV only.')
r('23.3', M, 'Print preview, PDF, spreadsheet export', 'B', '10.1')
r('23.4', M, 'Individual, selected, filtered and date-range printing', 'P', '10.1', 'Individual and filtered; selected-records and date-range printing only on some registers.')
r('23.5', M, 'Blank and completed measurement forms', 'B', '05.3')
r('23.6', M, 'Professional layout; historical documents printable', 'B', '10.1')
r('23.7', M, 'No internal costs or salaries on customer documents', 'B', '10.1')

M = 'Integration'
r('24.1', M, 'Common customer, order, garment, material, transaction records; enter once', 'B', 'new 04.5')
r('24.2', M, 'A blouse order creates: profile & history, garment file, delivery planner, allocation planner, material checklist, job card, ledger & cashbook (advance), PDF & WhatsApp', 'B', 'new 04.5')
r('24.3', M, 'A blouse order creates: pending lining record and pending outside tasks (handwork, dyeing)', 'P', 'new 04.5', 'Outside tasks yes; a lining-book entry is not created automatically.')
r('24.4', M, 'Records change only on an actual activity (requirement ≠ dispatch)', 'B', 'new 04.5')
r('24.5', M, 'Registers generated from shared data, not separate entry', 'B', 'new 04.5')

M = 'Data security'
r('25.1', M, 'Central database synchronised across devices; individual accounts; simultaneous access', 'P', '11.2', 'Central mode is coded but not demonstrated; the demo stores data in each browser.', 'Hosting choice and budget: Supabase (managed) or PocketBase (self-hosted)?')
r('25.2', M, 'Automatic backups and restore', 'P', '11.2', 'Manual export/restore exists; no automatic backup.')
r('25.3', M, 'Secure photos and measurements; confidential finance and salary', 'P', '11.2', 'Role permissions built; storage security depends on the hosting choice.')
r('25.4', M, 'Activity history, modification history, authorised export', 'B', '02.3')
r('25.5', M, 'Losing a device loses no data; sync and restore demonstrated before go-live', 'N', '11.2')

M = 'Acceptance & rollout'
r('26.1', M, 'Module-by-module review: functional / partial / to develop', 'B', '—', 'This register and the tracker.')
r('26.2', M, 'Priorities: Critical (central DB, security, billing, customers, search) … Optional (QR, analytics, integrations)', 'B', '—', 'Used to order the pending work in the tracker.')
r('26.3', M, '21 acceptance scenarios demonstrated before go-live', 'P', '—', 'See the Acceptance sheet: most pass on the demo; multi-device sync, backup restore, material issue, lining settlement pending.')
r('26.4', M, 'Manual registers retired only after accuracy is confirmed', 'Q', '—', '', 'Parallel-run period: how many weeks should paper and software run side by side?')
r('27.1', M, 'Use the measurement charts and additional requirements in the Google Drive folder', 'Q', '05.3', 'The four supplied measurement charts are built in; the Drive folder has not been reviewed for further requirements.', 'Please share access to the Drive folder (or upload its files) so the remaining documents can be checked.')

ACCEPT = [  # §26 scenarios: (scenario, expected, status, evidence)
 ('Blouse and suit order', 'Separate bills under one customer profile', 'B', 't12.py: BL-2026 and ST-1201 for existing customers'),
 ('Switching measurement modes', 'Existing values remain available', 'B', 'Chart ⇄ diagram share one record'),
 ('Searching previous customers', 'Historical measurements, bills and payments retrievable', 'B', 'Global search + customer profile'),
 ('Adding garments after billing', 'Relevant records update correctly', 'B', 'Add garments → revision, planners update'),
 ('Same-day urgent order', 'Immediate work allocation supported', 'P', 'Possible; no explicit same-day lane (see 12.7)'),
 ('Outside bulk dispatch', 'Multiple garments assigned together', 'B', 't14.py: one slip, 6 garments'),
 ('Partial outside receiving', 'Remaining items stay pending', 'B', 'Inward with partial quantity'),
 ('Master submission', 'Digital receiving acknowledgement recorded', 'B', 't14.py: received back → QC'),
 ('Repeated alteration', 'Complete correction history retained', 'B', 'Trial rounds and QC fail history'),
 ('Delivery with outstanding balance', 'Garment and payment statuses independent', 'B', 'Delivered with balance due'),
 ('Customer instalment', 'Customer ledger and cashbook update', 'B', 't12.py: split payment → statement & cashbook'),
 ('Weekly master salary', 'Cash and bank payments recorded correctly', 'B', 'Part cash, part UPI'),
 ('Monthly employee salary', 'Salary register and cashbook update', 'B', 'Monthly run → cashbook'),
 ('Flexible artisan payment', 'Remaining payable balance maintained', 'P', 'Vendor account; see 21.8'),
 ('Lining purchase', 'Accurate metre-wise calculation', 'B', 'Metres × rate per entry'),
 ('Material issue', 'Stock quantity updates correctly', 'P', 'Issue to garment works; bulk consumption missing'),
 ('WhatsApp e-bill', 'Correct PDF sent and status recorded', 'P', 'PDF + WhatsApp opened, sent logged; attach is manual'),
 ('Historical document printing', 'Complete, readable document', 'B', 'Earlier bill versions reprint'),
 ('Daily financial closing', 'Physical cash reconciliation accurate', 'B', 'Carried forward = last counted cash'),
 ('Multiple device access', 'Records remain synchronised', 'N', 'Needs the central database (25.1)'),
 ('Backup restoration', 'Business information recoverable', 'P', 'Manual export/restore; demo pending'),
]

LABEL = {'B': 'Built', 'P': 'Partly built', 'N': 'Not built', 'Q': 'Needs clarification'}

# ---------------------------------------------------------------------------------------------
# Change request 1 (client feedback of 22-12-2026) — see change-request-1-2026-12-22.md
# R = removed by client (CR-1): hidden in the app, code kept. Not counted in % complete.
# ---------------------------------------------------------------------------------------------
LABEL['R'] = 'Removed by client (CR-1)'
REMOVED = {
 '4.2': 'Work allocation removed from the dashboard (CR-1).', '4.3': 'Material preparation removed (CR-1).',
 '4.4': 'Pre-production tracking removed with material prep (CR-1).', '4.6': 'Master-wise production tracking removed (CR-1).',
 '4.7': 'Submission / packing tracking removed; QC is now a manual pass / reject (CR1.26).',
 '4.12': 'Quick actions replaced by the CR-1 dashboard buttons (CR1.1).',
 '5.2': 'Replaced: one customer per person, linked by relation (CR1.22).',
 '6.9': 'Replaced: work items clicked from a master, cost typed by hand (CR1.5).', '6.11': 'Replaced: no preset prices; every cost typed (CR1.5).',
 '8.6': 'Master assignment and stages removed (CR-1).', '8.8': 'Location tracking removed (CR-1).',
 '8.10': 'Submission / packing removed; QC pass / reject per article (CR1.26).',
 '9.4': 'Replaced: gender-wise charts Women / Men × Top / Bottom (CR1.19).',
 '10.3': 'Removed: specifications are kept on the uploaded design paper (CR1.11).',
 '12.1': 'Replaced: one planner by internal date, date / article / order views (CR1.25).',
 '12.4': 'Replaced: planner without masters, by internal date (CR1.25).',
 '13.1': 'Material preparation removed (CR-1).', '13.2': 'Material preparation removed (CR-1).', '13.3': 'Material preparation removed (CR-1).',
 '13.4': 'Material preparation removed (CR-1).', '13.5': 'Material preparation removed (CR-1).', '13.6': 'Bundle labels removed (CR-1).',
 '13.7': 'Bundle tracking removed (CR-1).',
 '14.1': 'Master register removed (CR-1).', '14.2': 'Allocation removed (CR-1).', '14.3': 'Allocation removed (CR-1).',
 '14.5': 'Stage tracking removed (CR-1).', '14.6': 'Stage tracking removed (CR-1).', '14.7': 'Stage tracking removed (CR-1).', '14.8': 'Stage tracking removed (CR-1).',
 '16.1': 'Hand-over records removed (CR-1).', '16.2': 'Hand-over records removed (CR-1).', '16.3': 'Replaced: QC is a pass / reject tick (CR1.26).',
 '16.5': 'Packing removed (CR-1).', '16.6': 'Packing removed (CR-1).', '16.7': 'Packing removed (CR-1).',
 '21.3': 'Replaced: unit-based pay typed by hand (CR1.30).', '24.3': 'Lining / outside tasks no longer auto-created (material prep removed).',
}
ANSWERED = {'7.5': 'WhatsApp Web (manual attach) accepted for now (CR-1 #9 of client notes).', '12.7': 'Urgent articles and orders are highlighted on the dashboard (CR1.27).'}
for x in R:
    if x['id'] in REMOVED: x['st'], x['note'], x['q'] = 'R', REMOVED[x['id']], ''
    if x['id'] in ANSWERED: x['q'] = ''; x['note'] = (x['note'] + ' ' + ANSWERED[x['id']]).strip()

def cr(n, mod, req, st, prd, note=''): r(f'CR1.{n}', mod, req, st, prd, note)
D, B, C, G, M, P_, Pl, Pr, CP, SP, RPT, AU = 'Dashboard', 'Orders & billing', 'Customers & CRM', 'Garment file & design', 'Measurements', 'Production & QC', 'Planners', 'Printing & export', 'Customer payments', 'Salaries & supplier payments', 'Printing & export', 'Access & users'
cr(1, D, 'Dashboard buttons: New job card — Blouse, New job card — Suit, Record payment, Outside work, Find customer; Allocate work hidden', 'P', 'new 01.1', 'Record payment and Find customer exist; job-card buttons and Outside work button to add.')
cr(2, D, 'Day and date top left; "Good morning, <user name>"', 'P', '01.1', 'Date shown; greeting to use the signed-in user\'s name.')
cr(3, B, 'Job card = one article; unique code on the BL / ST series (continues BL-2026, ST-1201)', 'N', 'new 04.1', 'Today the BL / ST number is the bill number.')
cr(4, B, 'Select customer and article by smart search', 'P', 'new 04.1', 'Customer search exists; article dropdown to become searchable.')
cr(5, B, 'Work items clicked from a master list; cost typed per unit; article itemised or one overall price', 'N', 'new 04.2', 'Waiting for the client\'s work-item list.')
cr(6, B, 'Fabric per article: customer supplied / studio provides / mixed; fabric cost as a typed item', 'P', 'new 04.2', 'Fabric source exists per part; "mixed" and fabric cost line to add.')
cr(7, B, 'Belongings taken, per article (free text, printed on the invoice)', 'P', 'new 04.2', 'Belongings register exists per bill.')
cr(8, B, 'Urgent flag and delivery date per article', 'P', 'new 04.2', 'Urgent and delivery date exist per garment.')
cr(9, B, 'Duplicate article: new job card pre-filled from an existing one', 'N', 'new 04.2')
cr(10, G, 'Design section as is (sketch, photos, references, khaka, upload) with a customer-approval checkbox', 'P', '05.5', 'Design section exists; approval checkbox to confirm / add.')
cr(11, G, 'Remove article specifications and fitting preferences from the job card', 'N', 'new 04.2')
cr(12, B, 'Job card footer shows only articles & pieces, subtotal, payable (no costs or margins)', 'N', 'new 04.2', 'Today the order screen shows input cost and margin to the owner.')
cr(13, B, 'Invoice per client per visit, numbered TD-0001 onwards; prefix configurable by the owner', 'N', 'new 04.3')
cr(14, B, 'Generate invoice from job cards: generate / edit / preview; advance part / full / none; balance shown', 'P', 'new 04.3', 'Preview / issue / balance exist on the bill.')
cr(15, B, 'Invoice-level committed delivery date; urgent articles marked "U" with their own date in the notes; "Urgent order" when all urgent', 'N', 'new 04.3')
cr(16, B, 'Update invoice: cancels the old one, issues a new number, references kept both ways; payments carried over', 'N', 'new 04.3', 'Today revisions are numbered -R1, -R2.')
cr(17, B, 'Discount kept; referral name and referral discount removed from the invoice', 'P', 'new 04.3', 'Discount exists; referral to remove.')
cr(18, CP, 'Non-cash payments: transaction no., date and amount mandatory', 'B', '09.1')
cr(19, M, 'Gender-wise charts: Women Top (Blouse + Kurti merged), Women Bottom, Men Top, Men Bottom (men\'s chart split); full chart always shown; images by gender', 'N', 'new 05.3')
cr(20, C, 'Gender on the customer, pre-filled from salutation / relation; spouse chosen by hand', 'N', 'new 03.1')
cr(21, M, 'Measurements saved per customer and pre-filled next visit; existing article-wise sets merged into the four charts', 'P', 'new 05.3', 'Re-use exists per article template.')
cr(22, C, 'One customer per person, linked by relation (separate job cards, bills, measurements)', 'N', 'new 03.1', 'Today family members sit inside one customer.')
cr(23, C, 'Same mobile within a family: warn but allow saving', 'B', '03.1')
cr(24, CP, 'One payment split across several bills, including relatives\' bills', 'P', '09.1', 'Split works across one customer\'s bills.')
cr(25, Pl, 'Planner: work due per day by internal date (delivery − 6); date-wise, article-wise, order-wise views; no masters', 'P', 'new 06.1', 'Delivery planner exists; internal-date views to add.')
cr(26, P_, 'QC per article: pass, or reject with rework closure date; shows client and internal dates', 'P', 'new 07.2', 'QC pass / fail exists inside the hidden production flow.')
cr(27, D, 'Needs attention: QC not done and internal date in next 2 days; rework closure in next 2 days; Monday holiday (Tuesday shown Sat / Sun); urgent highlighted', 'P', '01.1', 'Needs attention exists with different rules.')
cr(28, B, 'Delivered tap on the invoice; delivered items leave the planner', 'P', 'new 07.4', 'Delivery is marked per garment today.')
cr(29, AU, 'Employee KYC documents (PDF / JPG / PNG, up to 10 MB per file), owner-only', 'N', 'new 09.2')
cr(30, SP, 'Weekly unit-based pay: units and amount typed − advance − leaves − other deductions = net', 'P', '09.2', 'Advance and deductions exist; leaves and manual units / amount to add.')
cr(31, SP, 'Monthly fixed pay: fixed − advance − leaves − other deductions = net', 'P', '09.2', 'Leaves amount to add.')
cr(32, SP, 'Vendors: manual total − advance paid − adjustments = net payable', 'P', 'new 09.4')
cr(33, SP, 'Advances tracked with amount, date, mode, paid to; adjusted from pay', 'B', '09.2')
cr(34, SP, 'Salary slip PDF with the Tasmia logo', 'N', '09.2', 'Waiting for the logo file.')
cr(35, SP, 'Sunday 3 pm in-app reminder to the owner if weekly wages are not entered', 'N', '09.2')
cr(36, RPT, 'Analytics: salary outflow by role and payments by vendor, 2–3 month trends', 'N', 'new 10.2')
cr(37, RPT, 'Owner payment report: weekly and monthly outflow (salaries, vendors, expenses)', 'N', 'new 10.2')
cr(38, AU, 'Removed modules switched off in settings (code kept)', 'N', '11.3')

# ---------------------------------------------------------------------------------------------
# CR-1 build (branch build/cr1, 22-12-2026): statuses after the build. PRDs approved by Vishal Pawar in chat.
# ---------------------------------------------------------------------------------------------
CR_BUILT = {
 1: ('B', 'Built: dashboard buttons; Allocate work hidden.'), 2: ('B', 'Built.'), 3: ('B', 'Built: each article gets its own BL / ST number on save.'),
 4: ('B', 'Built: type-ahead for customer and article.'), 5: ('B', 'Built with a demo work-item list (Settings → Work items) until the client sends theirs.'),
 6: ('B', 'Built: Customer / Studio / Mixed; studio fabric as a "Fabric" work item.'), 7: ('B', 'Built: printed in the bill notes.'), 8: ('B', 'Built.'),
 9: ('B', 'Built.'), 10: ('B', 'Built: design section on the job card form (upload, draw sketch, references, khaka, approval tick) and on the job card page.'), 11: ('B', 'Built: not asked on the job card.'),
 12: ('B', 'Built.'), 13: ('B', 'Built: TD-0001 onwards, prefix in Settings (owner).'), 14: ('B', 'Built: generate panel on the bill.'),
 15: ('B', 'Built: (U) on the line, own date in notes, "Urgent order" when all urgent.'), 16: ('B', 'Built: old bill cancelled and kept, next number issued, payments carried over.'),
 17: ('B', 'Built.'), 18: ('B', 'Built.'), 19: ('B', 'Built: Women Top 34 fields; Men chart split at Ready Waist.'), 20: ('B', 'Built for new customers; existing customers defaulted from their primary member.'),
 21: ('B', 'Built: saved per customer with versions; existing article-wise sets merged by name.'),
 22: ('P', 'Built for new customers (linked by relation). Existing family members kept inside their customer; a one-time split can be done on request.'),
 23: ('B', 'Built.'), 24: ('B', 'Built: a payment lists the payer\'s own bills, then linked relatives\' bills; payments on a relative\'s bill are marked "paid by".'),
 25: ('B', 'Built: week board by internal date, by-article and by-bill views.'), 26: ('B', 'Built.'), 27: ('B', 'Built.'), 28: ('B', 'Built: Mark delivered on the bill.'),
 29: ('B', 'Built: owner-only uploads on the Salary master tab.'), 30: ('B', 'Built.'), 31: ('B', 'Built.'), 32: ('B', 'Built: Vendor payments tab.'), 33: ('B', 'Built: advance filled in automatically.'),
 34: ('B', 'Built; uses the logo in Settings — the Tasmia logo file is still awaited.'), 35: ('B', 'Built: shown on the dashboard and the wages page.'),
 36: ('B', 'Built: added below the v4 owner reports.'), 37: ('B', 'Built.'), 38: ('B', 'Built: Settings → Work items & bill no.'),
}
for x in R:
    if x['id'].startswith('CR1.'):
        n = int(x['id'].split('.')[1])
        if n in CR_BUILT: x['st'], x['note'] = CR_BUILT[n]

# ---------------------------------------------------------------------------------------------
# Change request 2 (client feedback round 2, 22/23-12-2026; decisions by Vishal Pawar in chat)
# ---------------------------------------------------------------------------------------------
REMOVED2 = {**{f'15.{i}': 'Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10).' for i in range(1, 10)},
            **{f'18.{i}': 'Materials removed by the client (CR-2); studio fabric is a typed work item.' for i in range(1, 9)},
            **{f'19.{i}': 'Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10).' for i in range(1, 9)},
            '5.7': 'Replaced: belongings typed per job card and printed on the bill (CR1.7); register hidden (CR2.14).',
            **{f'11.{i}': 'Belongings register hidden (CR2.14); belongings typed per job card (CR1.7).' for i in (1, 2, 3, 4, 9)}}
for x in R:
    if x['id'] in REMOVED2: x['st'], x['note'], x['q'] = 'R', REMOVED2[x['id']], ''
    if x['id'] == 'CR1.30': x['req'] = 'Weekly pay: amount typed − advance − leaves − other deductions = net (units removed in CR-2)'; x['note'] = 'Built; units removed (CR2.3).'
    if x['id'] == 'CR1.32': x['note'] = 'Superseded by CR2.10 (Vendor payments page).'
    if x['id'] == 'CR1.1': x['note'] = 'Built; Outside work button removed in CR-2.'
def cr2(n, mod, req, st, prd, note=''): r(f'CR2.{n}', mod, req, st, prd, note)
OP = 'Operations'
cr2(1, 'Materials inventory', 'Materials menu (stock, lining book) not shown; code kept, switched off', 'B', '11.3', 'Dashboard stock tile and material alerts removed too.')
cr2(2, 'Outside work', 'Outside work removed completely (menu, dashboard button and tile, Today lines, alerts)', 'B', '11.3', '')
cr2(3, SP, 'Salaries: no units anywhere; weekly wages = amount typed by hand', 'B', '09.2', 'Karigar weekly (units) report hidden with it.')
cr2(4, CP, 'Customer accounts: debtors\' amounts in red; "Show settled accounts" kept', 'B', '09.1', '')
cr2(5, B, 'Bill, payment, advance, expense and vendor dates can never be in the future', 'B', '04.3, 09.1', '')
cr2(6, C, 'Mobile numbers: 10 digits (optional +91 prefix); longer or shorter refused', 'B', '03.1', 'Customers, staff, vendors.')
cr2(7, M, 'Measurements: Tab / Enter = next, Delete (Mac) / Backspace on an empty box = previous, on-screen ‹ Previous / Next › in the same order', 'B', '05.3', '')
cr2(8, B, 'WhatsApp bill: phones / installed app share the PDF through the share menu; computer opens WhatsApp and downloads the PDF', 'B', '04.3', 'Bug fixed: WhatsApp was opened after the PDF and got blocked.')
cr2(9, CP, 'Every outstanding figure in red (dashboard Payments tile and list, bills, accounts, KPIs)', 'B', '09.1', 'Customer-facing bill PDF unchanged (v4 format).')
cr2(10, SP, 'Accounts → Vendor payments: payables, debit notes, advances, payments, balances, statement; vendor master', 'B', '09.4', '')
cr2(11, B, 'Cashbook: "Cash in hand" label; + Expense on open days, shown disabled with the reason on closed days', 'B', '09.3', '')
cr2(12, SP, 'Vendors can be deleted when they have no entries; Clear data removes vendors and their entries', 'B', '09.4, 11.1', '')
cr2(13, B, 'Terms & conditions: owner edits them in Settings → Shop setup; each line prints on the bill', 'B', '04.3', '')
cr2(14, C, 'Belongings register hidden; belongings typed per job card print on the bill', 'B', '04.2', '')
cr2(15, G, 'Images: remove and add again (also on approved designs, which then need approval again); "Choose from gallery" and "Take photo" (in-app camera) everywhere; fabric photos & swatches on the job card', 'B', '04.2', '')

# ---------------------------------------------------------------------------------------------
# Change request 3 (client feedback round 3, 23-12-2026; decisions by Vishal Pawar in chat)
# ---------------------------------------------------------------------------------------------
for x in R:
    if x['id'] == 'CR2.15': x['note'] = 'Built; the Fabric tab was removed in CR-3 (CR3.1) — fabric photos are added in the Design tab.'
def cr3(n, mod, req, st, prd, note=''): r(f'CR3.{n}', mod, req, st, prd, note)
cr3(1, G, 'Job card: Fabric section removed (fabric photos go in the Design tab; the Customer / Studio / Mixed fabric choice stays)', 'B', '04.2', '')
cr3(2, G, 'Owner sets the order of the job card sections and drops the ones not needed (Settings → Work items & bill no.)', 'B', '04.2, 11.3', 'At least one section stays.')
cr3(3, G, 'Job card history: what happened, by whom, date and time; only plain old → new values, no technical data', 'B', '04.2', '')
cr3(4, B, 'Job card Billing: item list (work item, bill column, units, rate, amount); no "Set price"; additional charges are added to the item list and the bill', 'B', '04.2', 'Bug fixed: additional charges were not counted on CR-1 job cards.')
cr3(5, B, 'Bill PDF (customer copy) does not print "Replaces …" or "Revision"', 'B', '04.3', 'The bill page still shows which bill it replaced.')
cr3(6, B, 'Bill and receipt PDFs can be sent on WhatsApp (share menu on phones; WhatsApp + download on a computer)', 'B', '04.3, 09.1', 'Bill page, Invoices & receipts.')
cr3(7, SP, 'Cashbook: all entry buttons in one row; PDF and CSV at the top right', 'B', '09.3', '')
cr3(8, SP, 'Cashbook calendar locked to today: any past day can be opened, never a future one', 'B', '09.3', '')
cr3(9, SP, 'Cashbook: + Recurring deposit — lowers cash in hand, not an expense; own closing line; daily amount pre-filled from Settings', 'B', '09.3', '')

def sortkey(i):
    a = i.replace('CR1.', '100.').replace('CR2.', '200.').replace('CR3.', '300.').split('.'); return [int(p) for p in a]
