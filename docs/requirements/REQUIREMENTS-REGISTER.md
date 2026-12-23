# Requirements register — client document of 28-11-2026 vs v4

Every point in the [client requirements](client-requirements-2026-11-28.md) ([PDF](TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf)) with its build status and the PRD that covers it.
IDs follow the client's section numbers (`6.12` = §6, 12th point). Checked against the v4 build on 2026-12-15; Change request 1 added on 2026-12-22. Generated from [`register.py`](register.py), so edit that file, then run `python3 docs/requirements/make_register.py`.

Includes **[Change request 1 of 22-12-2026](change-request-1-2026-12-22.md)**: points the client removed are marked ✖️ and left out of % complete; new points are `CR1.n`, `CR2.n` for [Change request 2](change-request-2-2026-12-23.md) and `CR3.n` for [Change request 3](change-request-3-2026-12-23.md).

**Legend:** ✅ Built · 🟡 Partly built · ⬜ Not built · ❓ Needs client clarification before building · ✖️ Removed by client (CR-1). **PRD** `new 07.3` = a PRD to be added when the PRDs are calibrated.

## Summary by module

| Module | Client § | Active points | ✅ | 🟡 | ⬜ | ❓ | ✖️ | Complete* |
|---|---|---|---|---|---|---|---|---|
| [Access & users](#access--users) | §2 | 8 | 7 | 1 | 0 | 0 | 0 | 94% |
| [Navigation & interface](#navigation--interface) | §3 | 8 | 3 | 4 | 1 | 0 | 0 | 62% |
| [Dashboard](#dashboard) | §4 | 10 | 9 | 1 | 0 | 0 | 6 | 95% |
| [Customers & CRM](#customers--crm) | §5, §11 | 28 | 21 | 5 | 1 | 1 | 7 | 84% |
| [Orders & billing](#orders--billing) | §6, §7 | 47 | 43 | 4 | 0 | 0 | 2 | 96% |
| [Garment file & design](#garment-file--design) | §8, §10 | 24 | 22 | 2 | 0 | 0 | 4 | 96% |
| [Measurements](#measurements) | §9 | 9 | 9 | 0 | 0 | 0 | 1 | 100% |
| [Planners](#planners) | §12 | 11 | 9 | 2 | 0 | 0 | 2 | 91% |
| [Material prep](#material-prep) | §13 | 0 | 0 | 0 | 0 | 0 | 7 | removed |
| [Production & QC](#production--qc) | §14, §16 | 3 | 2 | 1 | 0 | 0 | 13 | 83% |
| [Outside work](#outside-work) | §15 | 1 | 1 | 0 | 0 | 0 | 9 | 100% |
| [Communication, alterations & delivery](#communication-alterations--delivery) | §17 | 16 | 8 | 6 | 2 | 0 | 0 | 69% |
| [Materials inventory](#materials-inventory) | §18 | 1 | 1 | 0 | 0 | 0 | 8 | 100% |
| [Lining book](#lining-book) | §19 | 0 | 0 | 0 | 0 | 0 | 8 | removed |
| [Customer payments](#customer-payments) | §20 | 12 | 11 | 1 | 0 | 0 | 0 | 96% |
| [Salaries & supplier payments](#salaries--supplier-payments) | §21 | 22 | 18 | 2 | 2 | 0 | 1 | 86% |
| [Cashbook](#cashbook) | §22 | 9 | 5 | 2 | 2 | 0 | 0 | 67% |
| [Printing & export](#printing--export) | §23 | 9 | 7 | 2 | 0 | 0 | 0 | 89% |
| [Integration](#integration) | §24 | 4 | 4 | 0 | 0 | 0 | 1 | 100% |
| [Data security](#data-security) | §25 | 5 | 1 | 3 | 1 | 0 | 0 | 50% |
| [Acceptance & rollout](#acceptance--rollout) | §26, §27 | 5 | 2 | 1 | 0 | 2 | 0 | 50% |
| **Total** | | **232** | **183** | **37** | **9** | **3** | **69** | **87%** |

\* Complete = (built + ½ × partly built) ÷ active points (removed points excluded). It measures coverage of the client's points, not effort remaining.

## Access & users
Client §2 · 94% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 2.1 | Only Owner, Manager and Studio employees use the software | ✅ Built | 02.1 | Built-in roles Owner, Manager, Studio employee (+ Accounts). |
| 2.2 | Owner: full access. Manager: full operations + authorised finance. Employees: by assigned responsibility | ✅ Built | 02.1 | Module-wise permissions on roles. |
| 2.3 | Masters, karigars and artisans do not use the software; no separate apps for them | ✅ Built | 07.1 | Employees record everything; masters keep physical diaries. |
| 2.4 | Employees keep all digital allocation, receiving, production and payment records | ✅ Built | 07.1 |  |
| 2.5 | Printable job cards, measurement sheets and design instructions support physical diaries | 🟡 Partly built | 05.2 | Job card and measurement sheet print; job card does not yet include fabric photos and approved design (see 14.4). |
| 2.6 | Owner controls access to salaries, supplier costs, profitability, discounts, transaction edits, admin settings | ✅ Built | 02.1 | Sensitive permissions: payroll, salaries, costs, vendors.pay, discounts, txedit, config, users. |
| CR1.29 | Employee KYC documents (PDF / JPG / PNG, up to 10 MB per file), owner-only | ✅ Built | new 09.2 | Built: owner-only uploads on the Salary master tab. |
| CR1.38 | Removed modules switched off in settings (code kept) | ✅ Built | 11.3 | Built: Settings → Work items & bill no. |

## Navigation & interface
Client §3 · 62% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 3.1 | Main modules: Dashboard, Orders & Billing, Customers, Planners, Production, Outside Work, Materials, Accounts; reports/settings separate | ✅ Built | new 01.2 | v4 menu follows this order. |
| 3.2 | Clean layouts, visible action buttons, minimum scrolling, expandable sections | 🟡 Partly built | new 01.2 | New v4 screens follow this; some v3 screens (garment workflow, Configurator) are still dense. |
| 3.3 | Editable dropdown menus | 🟡 Partly built | new 11.3 | Locations, expense heads, lining types, stages are editable; not every list is. |
| 3.4 | Automatic calculations | ✅ Built | 04.2 | Bills, balances, wages, cashbook. |
| 3.5 | Quick photograph uploading | 🟡 Partly built | new 05.5 | Design, trials and garment photos upload; fabric, belongings and outward slips have no photo yet. |
| 3.6 | Draft-saving functionality | ⬜ Not built | new 01.2 | A new bill is lost if the page is closed before saving. |
| 3.7 | Mobile, tablet and desktop compatibility | ✅ Built | new 01.2 | Tested at 390 px and 1440 px. |
| 3.8 | Fields shown according to garment/activity; only essential fields mandatory | 🟡 Partly built | new 01.2 | Measurements and specs follow the garment template; liking/style is mandatory on every garment. **Question:** Is "liking / style" mandatory for every garment, or only for blouses? |

## Dashboard
Client §4 · 95% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 4.1 | Deliveries: today, tomorrow and upcoming | ✅ Built | 01.1 |  |
| 4.2 | Work allocation: blouse and suit assignments due | ✖️ Removed by client (CR-1) | 01.1 | Work allocation removed from the dashboard (CR-1). |
| 4.3 | Material preparation: pending linings, fabrics, accessories | ✖️ Removed by client (CR-1) | 01.1 | Material preparation removed (CR-1). |
| 4.4 | Pre-production: pending paper cutting, embroidery, dyeing | ✖️ Removed by client (CR-1) | 01.1 | Pre-production tracking removed with material prep (CR-1). |
| 4.5 | Outside work: to dispatch, to receive, overdue | ✅ Built | 01.1 |  |
| 4.6 | Production: master-wise pending and completed | ✖️ Removed by client (CR-1) | 01.1 | Master-wise production tracking removed (CR-1). |
| 4.7 | Completion: master submissions, QC, packing | ✖️ Removed by client (CR-1) | 01.1 | Submission / packing tracking removed; QC is now a manual pass / reject (CR1.26). |
| 4.8 | Customer service: customers to inform, trials, alterations | ✅ Built | 01.1 |  |
| 4.9 | Finance: payment follow-ups and scheduled payments | 🟡 Partly built | 01.1 | Outstanding bills shown; no scheduled-payment (promise-to-pay) date yet. **Question:** What is a "scheduled payment" — a date the customer promised to pay, or payments the studio must make? |
| 4.10 | Materials: low stock and purchase requirements | ✅ Built | 01.1 |  |
| 4.11 | Each indicator opens its detailed list (counts match) | ✅ Built | 01.1 | Automated check t10.py. |
| 4.12 | Quick actions: new bill, customer search, payment entry, work allocation, outside receiving | ✖️ Removed by client (CR-1) | 01.1 | Quick actions replaced by the CR-1 dashboard buttons (CR1.1). |
| 4.13 | Detailed analytics stays in the owner reports section | ✅ Built | 10.1 |  |
| CR1.1 | Dashboard buttons: New job card — Blouse, New job card — Suit, Record payment, Outside work, Find customer; Allocate work hidden | ✅ Built | new 01.1 | Built; Outside work button removed in CR-2. |
| CR1.2 | Day and date top left; "Good morning, <user name>" | ✅ Built | 01.1 | Built. |
| CR1.27 | Needs attention: QC not done and internal date in next 2 days; rework closure in next 2 days; Monday holiday (Tuesday shown Sat / Sun); urgent highlighted | ✅ Built | 01.1 | Built. |

## Customers & CRM
Client §5, §11 · 84% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 5.1 | Permanent customer record: name, contact numbers, WhatsApp, address | ✅ Built | 03.1 |  |
| 5.2 | Family profiles; billing under primary customer, measurements and garments per member | ✖️ Removed by client (CR-1) | 03.1 | Replaced: one customer per person, linked by relation (CR1.22). |
| 5.3 | Order history: current, completed, previous | ✅ Built | 03.1 |  |
| 5.4 | Dated measurement sets and fitting preferences | ✅ Built | 05.3 |  |
| 5.5 | Design history: approved sketches, photos, specifications | ✅ Built | new 05.5 | Per garment; visible from the customer profile. |
| 5.6 | Alteration history: fitting issues and corrections | ✅ Built | new 07.3 | Trial rounds with alteration lines are kept. |
| 5.7 | Customer belongings received and returned | ✖️ Removed by client (CR-1) | 03.3 | Replaced: belongings typed per job card and printed on the bill (CR1.7); register hidden (CR2.14). |
| 5.8 | Financial history: bills, payments, credits, outstanding | ✅ Built | 09.1 |  |
| 5.9 | Communication history: telephone calls, WhatsApp, follow-ups | 🟡 Partly built | new 03.4 | WhatsApp messages are logged; telephone calls and follow-up dates are not. |
| 5.10 | Important notes: permanent preferences and instructions | 🟡 Partly built | 03.1 | A customer notes field exists; not shown prominently on new bills. |
| 5.11 | Prevent duplicate customer profiles | ✅ Built | 03.1 | Name + mobile (+ DOB) blocked; near matches warned. |
| 5.12 | Search: full or partial name | ✅ Built | 03.2 |  |
| 5.13 | Search: primary or alternate number | ✅ Built | 03.2 | Current, WhatsApp and old numbers. |
| 5.14 | Search: family member name | ✅ Built | 03.2 |  |
| 5.15 | Search: bill number or garment ID | ✅ Built | 03.2 |  |
| 5.16 | Search: garment description, category or fabric colour | ✅ Built | 03.2 |  |
| 5.17 | Search: order date, delivery date or date range | ⬜ Not built | 03.2 | No date or date-range search yet. |
| 5.18 | Search: master or artisan name | ✅ Built | 03.2 |  |
| 5.19 | Search: payment amount, date, method or transaction reference | 🟡 Partly built | 03.2 | Amount, date and reference work; payment method is not searchable. |
| 5.20 | Completed and delivered orders stay accessible for years | ✅ Built | 03.2 |  |
| 5.21 | History retained according to access and a data-retention policy | ❓ Needs clarification | 11.2 | Nothing is deleted today. **Question:** What retention policy does the studio want (keep everything, or archive after N years)? |
| 11.1 | Belongings: item, quantity, purpose, date received, condition, location, holder | ✖️ Removed by client (CR-1) | 03.3 | Belongings register hidden (CR2.14); belongings typed per job card (CR1.7). |
| 11.2 | Belongings: photograph | ✖️ Removed by client (CR-1) | 03.3 | Belongings register hidden (CR2.14); belongings typed per job card (CR1.7). |
| 11.3 | Belongings: related bill and garment | ✖️ Removed by client (CR-1) | 03.3 | Belongings register hidden (CR2.14); belongings typed per job card (CR1.7). |
| 11.4 | Belongings: return status, date and employee confirming | ✖️ Removed by client (CR-1) | 03.3 | Belongings register hidden (CR2.14); belongings typed per job card (CR1.7). |
| 11.5 | Kept separate from chargeable garments | ✅ Built | 03.3 |  |
| 11.6 | Shown on customer acknowledgement (bill) and packing checklist | 🟡 Partly built | 03.3 | On the bill; not on a packing checklist yet. |
| 11.7 | Warning at final delivery if anything is unreturned | ✅ Built | 03.3 |  |
| 11.8 | Partial return | ✅ Built | 03.3 |  |
| 11.9 | One belongings register (no duplicate lists) | ✖️ Removed by client (CR-1) | 03.3 | Belongings register hidden (CR2.14); belongings typed per job card (CR1.7). |
| CR1.20 | Gender on the customer, pre-filled from salutation / relation; spouse chosen by hand | ✅ Built | new 03.1 | Built for new customers; existing customers defaulted from their primary member. |
| CR1.22 | One customer per person, linked by relation (separate job cards, bills, measurements) | 🟡 Partly built | new 03.1 | Built for new customers (linked by relation). Existing family members kept inside their customer; a one-time split can be done on request. |
| CR1.23 | Same mobile within a family: warn but allow saving | ✅ Built | 03.1 | Built. |
| CR2.6 | Mobile numbers: 10 digits (optional +91 prefix); longer or shorter refused | ✅ Built | 03.1 | Customers, staff, vendors. |
| CR2.14 | Belongings register hidden; belongings typed per job card print on the bill | ✅ Built | 04.2 |  |

## Orders & billing
Client §6, §7 · 96% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 6.1 | Separate blouse (BL) bill numbering and register | ✅ Built | 04.1 | Continues from BL-2026. |
| 6.2 | Separate suit (ST) bill numbering and register | ✅ Built | 04.1 | Continues from ST-1201. |
| 6.3 | Multiple garments under one bill | ✅ Built | 04.1 |  |
| 6.4 | Multiple bills under one customer account | ✅ Built | 09.1 |  |
| 6.5 | Standalone alteration orders (and service orders) | ✅ Built | 04.1 | Bill types: order, alteration, service. **Question:** Should alteration / service orders have their own bill book, or stay in BL / ST? |
| 6.6 | No repeated entry of customer details across BL and ST bills | ✅ Built | 04.1 |  |
| 6.7 | Garment categories: blouse, suit, top, bottom, kurti, pants, Patiala, Anarkali, lehenga, jacket, one-piece, frock, gown, petticoat, dupatta, kurta, Modi jacket, Jodhpuri, sherwani… | 🟡 Partly built | new 11.3 | 9 article types are set up (blouse, top/kurti, bottom, suit, lehenga, kurta, trouser, sherwani, saree finishing); the rest need adding. **Question:** Please confirm the measurement chart and charges for each extra category (from the Drive folder, §27). |
| 6.8 | Authorised users can add categories | ✅ Built | new 11.3 | Configurator → new garment type. |
| 6.9 | Charge categories: stitching, embroidery, fabrics, supporting materials, decorative, saree services, dupatta services, external services, alterations, additional (delivery, misc.) | ✖️ Removed by client (CR-1) | 04.2 | Replaced: work items clicked from a master, cost typed by hand (CR1.5). |
| 6.10 | Other / custom charge with description, quantity, rate, amount | ✅ Built | 04.2 |  |
| 6.11 | Frequently used charges as editable presets, not fixed prices | ✖️ Removed by client (CR-1) | 04.2 / 11.1 | Replaced: no preset prices; every cost typed (CR1.5). |
| 6.12 | Bill layout per the illustrative format (charge columns, summary, payment details, notes, thank-you) | ✅ Built | 04.3 |  |
| 6.13 | Automatic totals, quantity rates, discounts, taxes, advances, balances | ✅ Built | 04.2 |  |
| 6.14 | Add garments to an existing order | ✅ Built | 04.4 |  |
| 6.15 | Add or modify service charges after booking | ✅ Built | 04.4 | Reason required once issued. |
| 6.16 | Add paid or free alterations to a bill | 🟡 Partly built | 04.4 | Possible as a charge line (rate 0 for free); no dedicated "free alteration" option. |
| 6.17 | Record additional advances | ✅ Built | 09.1 |  |
| 6.18 | Change individual garment delivery dates | ✅ Built | 06.2 | Reason recorded; original promised date kept. |
| 6.19 | Apply authorised discounts | ✅ Built | 04.2 | Needs the discounts permission. |
| 6.20 | Cancel items with a documented reason | ✅ Built | 04.4 |  |
| 6.21 | Original bills and payments stay available; revised bills generated | ✅ Built | 04.3 | Versions BL-xxxx, -R1, -R2. |
| 7.1 | E-bill PDF: branding, customer, bill category/number/date, items, charges & qty, totals & discounts, advance & method, balance | ✅ Built | 04.3 |  |
| 7.2 | E-bill PDF: promised delivery date, customer belongings received, studio terms | ✅ Built | 04.3 |  |
| 7.3 | Preview bill before issuing | 🟡 Partly built | 04.3 | Works, but the on-screen preview title says INVOICE while the PDF says BLOUSE / SUIT BILL. |
| 7.4 | Print bill and download PDF | ✅ Built | 04.3 |  |
| 7.5 | Send on WhatsApp to the registered number | 🟡 Partly built | 04.3 | Downloads the PDF and opens WhatsApp; the user attaches the file. Fully automatic sending needs the WhatsApp Business API (paid). WhatsApp Web (manual attach) accepted for now (CR-1 #9 of client notes). |
| 7.6 | Send updated bill | ✅ Built | 04.3 |  |
| 7.7 | Retrieve previous bill versions | ✅ Built | 04.3 |  |
| CR1.3 | Job card = one article; unique code on the BL / ST series (continues BL-2026, ST-1201) | ✅ Built | new 04.1 | Built: each article gets its own BL / ST number on save. |
| CR1.4 | Select customer and article by smart search | ✅ Built | new 04.1 | Built: type-ahead for customer and article. |
| CR1.5 | Work items clicked from a master list; cost typed per unit; article itemised or one overall price | ✅ Built | new 04.2 | Built with a demo work-item list (Settings → Work items) until the client sends theirs. |
| CR1.6 | Fabric per article: customer supplied / studio provides / mixed; fabric cost as a typed item | ✅ Built | new 04.2 | Built: Customer / Studio / Mixed; studio fabric as a "Fabric" work item. |
| CR1.7 | Belongings taken, per article (free text, printed on the invoice) | ✅ Built | new 04.2 | Built: printed in the bill notes. |
| CR1.8 | Urgent flag and delivery date per article | ✅ Built | new 04.2 | Built. |
| CR1.9 | Duplicate article: new job card pre-filled from an existing one | ✅ Built | new 04.2 | Built. |
| CR1.12 | Job card footer shows only articles & pieces, subtotal, payable (no costs or margins) | ✅ Built | new 04.2 | Built. |
| CR1.13 | Invoice per client per visit, numbered TD-0001 onwards; prefix configurable by the owner | ✅ Built | new 04.3 | Built: TD-0001 onwards, prefix in Settings (owner). |
| CR1.14 | Generate invoice from job cards: generate / edit / preview; advance part / full / none; balance shown | ✅ Built | new 04.3 | Built: generate panel on the bill. |
| CR1.15 | Invoice-level committed delivery date; urgent articles marked "U" with their own date in the notes; "Urgent order" when all urgent | ✅ Built | new 04.3 | Built: (U) on the line, own date in notes, "Urgent order" when all urgent. |
| CR1.16 | Update invoice: cancels the old one, issues a new number, references kept both ways; payments carried over | ✅ Built | new 04.3 | Built: old bill cancelled and kept, next number issued, payments carried over. |
| CR1.17 | Discount kept; referral name and referral discount removed from the invoice | ✅ Built | new 04.3 | Built. |
| CR1.28 | Delivered tap on the invoice; delivered items leave the planner | ✅ Built | new 07.4 | Built: Mark delivered on the bill. |
| CR2.5 | Bill, payment, advance, expense and vendor dates can never be in the future | ✅ Built | 04.3, 09.1 |  |
| CR2.8 | WhatsApp bill: phones / installed app share the PDF through the share menu; computer opens WhatsApp and downloads the PDF | ✅ Built | 04.3 | Bug fixed: WhatsApp was opened after the PDF and got blocked. |
| CR2.11 | Cashbook: "Cash in hand" label; + Expense on open days, shown disabled with the reason on closed days | ✅ Built | 09.3 |  |
| CR2.13 | Terms & conditions: owner edits them in Settings → Shop setup; each line prints on the bill | ✅ Built | 04.3 |  |
| CR3.4 | Job card Billing: item list (work item, bill column, units, rate, amount); no "Set price"; additional charges are added to the item list and the bill | ✅ Built | 04.2 | Bug fixed: additional charges were not counted on CR-1 job cards. |
| CR3.5 | Bill PDF (customer copy) does not print "Replaces …" or "Revision" | ✅ Built | 04.3 | The bill page still shows which bill it replaced. |
| CR3.6 | Bill and receipt PDFs can be sent on WhatsApp (share menu on phones; WhatsApp + download on a computer) | ✅ Built | 04.3, 09.1 | Bill page, Invoices & receipts. |

## Garment file & design
Client §8, §10 · 96% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 8.1 | Identification: customer, bill number, description | ✅ Built | 05.1 |  |
| 8.2 | Fabric: source, colour, photograph, quantity, condition | 🟡 Partly built | 05.1 | Source, colour, quantity, condition per part; no fabric photo. |
| 8.3 | Measurements: selected set and fitting instructions | ✅ Built | 05.3 |  |
| 8.4 | Design specifications: approved sketch, photos, technical details | ✅ Built | new 05.5 |  |
| 8.5 | Material requirements: linings, trims, cups, accessories | ✅ Built | 05.4 |  |
| 8.6 | Production: assigned master, stages, deadlines | ✖️ Removed by client (CR-1) | 05.1 | Master assignment and stages removed (CR-1). |
| 8.7 | Outside work: artisan and outward/inward records | ✅ Built | 05.1 |  |
| 8.8 | Physical location of garment or bundle | ✖️ Removed by client (CR-1) | 05.1 | Location tracking removed (CR-1). |
| 8.9 | Trials and alterations: fitting observations and corrections | ✅ Built | new 07.3 |  |
| 8.10 | Completion: master submission, QC, packing | ✖️ Removed by client (CR-1) | 07.2 | Submission / packing removed; QC pass / reject per article (CR1.26). |
| 8.11 | Delivery: collection, dispatch, delivery information | 🟡 Partly built | new 07.4 | Collection recorded; home dispatch details are not. |
| 8.12 | Billing: garment charges and bill | ✅ Built | 05.1 |  |
| 8.13 | History of activities and changes | ✅ Built | 05.1 |  |
| 8.14 | Key information on top, the rest in expandable sections | ✅ Built | 05.1 |  |
| 10.1 | Draw designs digitally | ✅ Built | new 05.5 | Sketch pad on front/back stencils. |
| 10.2 | Photograph handwritten sketches; upload multiple reference photos | ✅ Built | new 05.5 |  |
| 10.3 | Specifications: neckline, sleeves, pattern, opening, padding, lining, embroidery, border, motif, dori, hangings, finishing | ✖️ Removed by client (CR-1) | new 05.5 | Removed: specifications are kept on the uploaded design paper (CR1.11). |
| 10.4 | Fabric source: customer / Tasmia / purchased for the order | ✅ Built | 05.1 |  |
| 10.5 | Fabric components recorded separately (blouse, top, bottom, dupatta…) | ✅ Built | 05.1 |  |
| 10.6 | Instructions in 10 categories | ✅ Built | 05.2 |  |
| 10.7 | Critical instructions appear on garment records and job cards | ✅ Built | 05.2 |  |
| 10.8 | Internal instructions separate from customer-facing information | ✅ Built | 05.2 |  |
| CR1.10 | Design section as is (sketch, photos, references, khaka, upload) with a customer-approval checkbox | ✅ Built | 05.5 | Built: design section on the job card form (upload, draw sketch, references, khaka, approval tick) and on the job card page. |
| CR1.11 | Remove article specifications and fitting preferences from the job card | ✅ Built | new 04.2 | Built: not asked on the job card. |
| CR2.15 | Images: remove and add again (also on approved designs, which then need approval again); "Choose from gallery" and "Take photo" (in-app camera) everywhere; fabric photos & swatches on the job card | ✅ Built | 04.2 | Built; the Fabric tab was removed in CR-3 (CR3.1) — fabric photos are added in the Design tab. |
| CR3.1 | Job card: Fabric section removed (fabric photos go in the Design tab; the Customer / Studio / Mixed fabric choice stays) | ✅ Built | 04.2 |  |
| CR3.2 | Owner sets the order of the job card sections and drops the ones not needed (Settings → Work items & bill no.) | ✅ Built | 04.2, 11.3 | At least one section stays. |
| CR3.3 | Job card history: what happened, by whom, date and time; only plain old → new values, no technical data | ✅ Built | 04.2 |  |

## Measurements
Client §9 · 100% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 9.1 | Method A: illustrated entry (terms, positions, front/back, fields, units, explanations) | ✅ Built | 05.3 |  |
| 9.2 | Method B: Tasmia's measurement chart in compact table, original names and order | ✅ Built | 05.3 | Blouse 24, Top 25, Bottom 20, Mens 25 from the supplied charts. |
| 9.3 | Both methods use the same data; switching keeps values | ✅ Built | 05.3 |  |
| 9.4 | Garment-specific templates; separate top and bottom | ✖️ Removed by client (CR-1) | 05.3 | Replaced: gender-wise charts Women / Men × Top / Bottom (CR1.19). |
| 9.5 | Measurement dates and source (who took them) | ✅ Built | 05.3 |  |
| 9.6 | Previous vs current comparison | ✅ Built | 05.3 |  |
| 9.7 | Per family member records | ✅ Built | 05.3 |  |
| CR1.19 | Gender-wise charts: Women Top (Blouse + Kurti merged), Women Bottom, Men Top, Men Bottom (men's chart split); full chart always shown; images by gender | ✅ Built | new 05.3 | Built: Women Top 34 fields; Men chart split at Ready Waist. |
| CR1.21 | Measurements saved per customer and pre-filled next visit; existing article-wise sets merged into the four charts | ✅ Built | new 05.3 | Built: saved per customer with versions; existing article-wise sets merged by name. |
| CR2.7 | Measurements: Tab / Enter = next, Delete (Mac) / Backspace on an empty box = previous, on-screen ‹ Previous / Next › in the same order | ✅ Built | 05.3 |  |

## Planners
Client §12 · 91% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 12.1 | Three planners: delivery, blouse allocation, suit allocation | ✖️ Removed by client (CR-1) | 06.1 / 06.2 | Replaced: one planner by internal date, date / article / order views (CR1.25). |
| 12.2 | Allocation date = delivery − 6 days | ✅ Built | 06.2 | Skips studio-off days; lead time is a setting. |
| 12.3 | Planner entries generated automatically from the delivery date | ✅ Built | 06.2 |  |
| 12.4 | Planner shows customer, bill no., contact, garment, qty, master, allocation date, delivery date, pending materials, outside work status, important instructions | ✖️ Removed by client (CR-1) | 06.2 | Replaced: planner without masters, by internal date (CR1.25). |
| 12.5 | Manual date changes for complex garments | ✅ Built | 06.2 |  |
| 12.6 | Studio holidays considered | ✅ Built | 06.2 |  |
| 12.7 | Urgent and same-day orders | 🟡 Partly built | 06.2 | Urgent flag exists; a same-day order lands as an overdue allocation rather than an explicit same-day lane. Urgent articles and orders are highlighted on the dashboard (CR1.27). |
| 12.8 | Specific delivery times | ✅ Built | 04.1 |  |
| 12.9 | Postponed deliveries keep the original promised date | ✅ Built | 06.2 |  |
| 12.10 | Individual garment deadlines | ✅ Built | 06.2 |  |
| 12.11 | Garments added after booking join the planners | ✅ Built | 04.4 |  |
| 12.12 | Filters: date, master, garment, status | 🟡 Partly built | 06.2 | Week (date), master and status filters; no garment-type filter. |
| CR1.25 | Planner: work due per day by internal date (delivery − 6); date-wise, article-wise, order-wise views; no masters | ✅ Built | new 06.1 | Built: week board by internal date, by-article and by-bill views. |

## Material prep
Client §13 · removed by client (CR-1)

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 13.1 | Checklist per garment: fabric, lining, cups/padding, piping/trims, hooks/buttons/zips, dori/hangings, accessories | ✖️ Removed by client (CR-1) | 05.4 | Material preparation removed (CR-1). |
| 13.2 | Statuses: required, available, to purchase, swatch given, received, in bundle | ✖️ Removed by client (CR-1) | 05.4 | Material preparation removed (CR-1). |
| 13.3 | Pre-stitching (paper cutting, khaka, embroidery, dyeing, fabric purchase) scheduled before allocation | ✖️ Removed by client (CR-1) | 05.4 | Material preparation removed (CR-1). |
| 13.4 | Pre-stitching requirements created automatically from confirmed specs | ✖️ Removed by client (CR-1) | 05.4 | Material preparation removed (CR-1). |
| 13.5 | Warnings for incomplete activities | ✖️ Removed by client (CR-1) | 05.4 | Material preparation removed (CR-1). |
| 13.6 | Bundle labels: customer, bill, garment, allocation date, delivery date, master, instructions | ✖️ Removed by client (CR-1) | 05.4 | Bundle labels removed (CR-1). |
| 13.7 | Bundle location and readiness visible | ✖️ Removed by client (CR-1) | 05.1 | Bundle tracking removed (CR-1). |

## Production & QC
Client §14, §16 · 83% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 14.1 | Master register: name & specialisation, garments, customer/bill, allocation date, expected completion, pending, completed/submitted, corrections | ✖️ Removed by client (CR-1) | 07.1 | Master register removed (CR-1). |
| 14.2 | Manager controls allocation; bulk allocation | ✖️ Removed by client (CR-1) | 06.2 | Allocation removed (CR-1). |
| 14.3 | Cutting masters separate from stitching karigars | ✖️ Removed by client (CR-1) | 07.1 | Allocation removed (CR-1). |
| 14.4 | Job card: measurements, fabric photos, approved designs, cutting & stitching instructions, deadlines | 🟡 Partly built | 05.2 | Measurements, instructions, steps and dates print; fabric photos and design sketch are not on the new job card. |
| 14.5 | Standard blouse workflow (order → … → delivery) | ✖️ Removed by client (CR-1) | 07.1 | Stage tracking removed (CR-1). |
| 14.6 | Standard suit workflow | ✖️ Removed by client (CR-1) | 07.1 | Stage tracking removed (CR-1). |
| 14.7 | Service-only workflow (receive → service → receive back → QC → pack → notify → deliver) | ✖️ Removed by client (CR-1) | 07.1 | Stage tracking removed (CR-1). |
| 14.8 | Stages optional, configurable, repeatable; no unnecessary updates | ✖️ Removed by client (CR-1) | 07.1 | Stage tracking removed (CR-1). |
| 16.1 | Master handover record: master, customer/bill, garment & qty, date & time, receiving employee, condition, notes | ✖️ Removed by client (CR-1) | 07.2 | Hand-over records removed (CR-1). |
| 16.2 | Submission does not mean ready | ✖️ Removed by client (CR-1) | 07.2 | Hand-over records removed (CR-1). |
| 16.3 | QC checklist: design, fabric/colour, measurements, neckline/sleeves, embroidery placement, stitching, hemming/fasteners, dori/hangings, pressing, special instructions | ✖️ Removed by client (CR-1) | 07.2 | Replaced: QC is a pass / reject tick (CR1.26). |
| 16.4 | Failed QC reassigned with instructions and deadline | ✅ Built | 07.2 |  |
| 16.5 | Packing verifies garments, billed services, accessories, samples, belongings, remaining fabric, bill copy | ✖️ Removed by client (CR-1) | 07.2 | Packing removed (CR-1). |
| 16.6 | Package number and storage location | ✖️ Removed by client (CR-1) | 07.2 | Packing removed (CR-1). |
| 16.7 | Partial packing when only some garments are ready | ✖️ Removed by client (CR-1) | 07.2 | Packing removed (CR-1). |
| CR1.26 | QC per article: pass, or reject with rework closure date; shows client and internal dates | ✅ Built | new 07.2 | Built. |

## Outside work
Client §15 · 100% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 15.1 | Fixed provider auto-selected for drywash/steam press and fall & pico | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.2 | Handwork / embroidery: choose from 3–4 artisans via dropdown; defaults editable | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.3 | Outward record: customer & bill, garment, service, provider, qty, dates, agreed charges, responsible employee | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.4 | Outward record: design references & photos, paper cutting, reference belongings, special instructions | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.5 | Inward record: date, qty received, pending, condition, actual charges, receiving employee | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.6 | Inward record: completion status, corrections required, current location | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.7 | Bulk dispatch across customers; partial receiving keeps the rest pending | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.8 | Register per provider; one consolidated register with service filters | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| 15.9 | Pending requirement kept distinct from physically dispatched | ✖️ Removed by client (CR-1) | 08.1 | Outside work removed by the client (CR-2). Vendor payments kept under Accounts (CR2.10). |
| CR2.2 | Outside work removed completely (menu, dashboard button and tile, Today lines, alerts) | ✅ Built | 11.3 |  |

## Communication, alterations & delivery
Client §17 · 69% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 17.1 | Editable WhatsApp templates: confirmation, trial reminder, ready, delivery change, alteration done, payment reminder, home delivery | 🟡 Partly built | new 03.4 | Editable presets exist for confirmation, trial reminder, delay / delivery change, ready, payment reminder; alteration-completed and home-delivery templates still to add. |
| 17.2 | Telephone call records | ⬜ Not built | new 03.4 |  |
| 17.3 | Communication history: date, employee, customer response, follow-up date | 🟡 Partly built | new 03.4 | Date and employee logged; no customer response or follow-up date. |
| 17.4 | Minor alteration: immediate correction | ✅ Built | new 07.3 |  |
| 17.5 | Major alteration with scheduled completion date | ✅ Built | new 07.3 |  |
| 17.6 | Repeat alteration: extra trial and correction record | ✅ Built | new 07.3 | Trial rounds. |
| 17.7 | Standalone alteration as a separate service order | ✅ Built | 04.1 |  |
| 17.8 | Old garment added to an existing bill | ✅ Built | 04.4 |  |
| 17.9 | Free alteration recorded at zero charge; paid alteration adds charges | 🟡 Partly built | new 07.3 | Charge line can be added; no free/paid switch on the alteration itself. |
| 17.10 | Outside alteration linked to the outside-work register | 🟡 Partly built | new 07.3 | Works if an outside step is added; not offered from the alteration screen. |
| 17.11 | Each alteration: garment, fitting issue, instructions, assigned person, expected and actual completion, charges; history kept | 🟡 Partly built | new 07.3 | Charges per alteration missing. |
| 17.12 | Complete and partial deliveries | ✅ Built | new 07.4 |  |
| 17.13 | Studio collection | ✅ Built | new 07.4 |  |
| 17.14 | Home delivery (Porter or other): address, contact, booking ref, dispatch, charges, receiving confirmation | ⬜ Not built | new 07.4 | Porter integration is optional per the client. |
| 17.15 | Delivery before/after payment, with authorised outstanding | 🟡 Partly built | new 07.4 | Delivery is allowed with a balance; no "authorised by" record. **Question:** Who may authorise delivery with an outstanding balance? |
| 17.16 | Delivery status and payment status independent | ✅ Built | new 07.4 |  |

## Materials inventory
Client §18 · 100% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 18.1 | Categories: lining/interlining, padding, stitching materials, fasteners, trims, decorative, embroidery materials, saree materials, packing | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.2 | Stock register: name, category, colour, size, spec, opening, purchased, issued, returns, wastage, available, rate, supplier | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.3 | Units: metres, pieces, pairs, sets, packets, reels, cones, grams, custom; decimals | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.4 | Purchases update stock and supplier account | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.5 | Garment-wise consumption for expensive items; bulk consumption for common items | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.6 | Minimum stock levels and reminders | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.7 | Customer-owned materials separate from studio stock | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| 18.8 | Retail inventory out of scope | ✖️ Removed by client (CR-1) | new 12.1 | Materials removed by the client (CR-2); studio fabric is a typed work item. |
| CR2.1 | Materials menu (stock, lining book) not shown; code kept, switched off | ✅ Built | 11.3 | Dashboard stock tile and material alerts removed too. |

## Lining book
Client §19 · removed by client (CR-1)

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 19.1 | Lining requirement: customer, bill, garment, type, colour, estimated qty, swatch date, supplier, receiving date, actual metres | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.2 | Bulk swatch collection and bulk receiving | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.3 | Metres × rate calculated; types follow Tasmia's lining book | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.4 | Historical rates unchanged when new rates are introduced | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.5 | Monthly statement: type & colour-wise quantities, total metres, rates, value | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.6 | Monthly statement: previous outstanding, returns/adjustments, advances, paid, balance | ✖️ Removed by client (CR-1) | new 09.4 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.7 | Monthly payments: cash, bank, partial, carried forward | ✖️ Removed by client (CR-1) | new 09.4 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |
| 19.8 | Lining register, stock and supplier account interconnected | ✖️ Removed by client (CR-1) | new 12.2 | Lining book removed with Materials (CR-2); lining suppliers are paid through Vendor payments (CR2.10). |

## Customer payments
Client §20 · 96% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 20.1 | Orders with or without advance; multiple advances and instalments; partial and full | ✅ Built | 09.1 |  |
| 20.2 | Payments before or after delivery | ✅ Built | 09.1 |  |
| 20.3 | Payments against multiple bills and previous outstanding | ✅ Built | 09.1 |  |
| 20.4 | Customer credits and refunds | ✅ Built | 09.1 |  |
| 20.5 | Methods: cash, UPI, card, cheque, bank transfer | ✅ Built | 09.1 | Transaction number required for non-cash. |
| 20.6 | Mixed payment methods in one receipt | 🟡 Partly built | 09.1 | Record two entries (e.g. cash + UPI); not one split receipt. |
| 20.7 | Consolidated customer ledger in the sample format | ✅ Built | 09.1 |  |
| 20.8 | Select several BL/ST bills and allocate one receipt manually; balances update without duplicate entries | ✅ Built | 09.1 | Automated check t12.py. |
| CR1.18 | Non-cash payments: transaction no., date and amount mandatory | ✅ Built | 09.1 | Built. |
| CR1.24 | One payment split across several bills, including relatives' bills | ✅ Built | 09.1 | Built: a payment lists the payer's own bills, then linked relatives' bills; payments on a relative's bill are marked "paid by". |
| CR2.4 | Customer accounts: debtors' amounts in red; "Show settled accounts" kept | ✅ Built | 09.1 |  |
| CR2.9 | Every outstanding figure in red (dashboard Payments tile and list, bills, accounts, KPIs) | ✅ Built | 09.1 | Customer-facing bill PDF unchanged (v4 format). |

## Salaries & supplier payments
Client §21 · 86% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 21.1 | Masters weekly; studio employees monthly | ✅ Built | 09.2 |  |
| 21.2 | Weekly master register: salary, period, previous outstanding, advances, additions, deductions, net, paid, balance | 🟡 Partly built | 09.2 | All except carried-forward previous outstanding. |
| 21.3 | Masters paid on fixed weekly salary or on work done | ✖️ Removed by client (CR-1) | 09.2 | Replaced: unit-based pay typed by hand (CR1.30). |
| 21.4 | Split payment: part cash, part bank | ✅ Built | 09.2 | Pay a run in parts with different modes. |
| 21.5 | Advances adjusted without being counted twice | ✅ Built | 09.2 |  |
| 21.6 | Monthly employee register: designation, salary, period, advances, incentives, deductions, method, date, outstanding | ✅ Built | 09.2 |  |
| 21.7 | Salary information confidential | ✅ Built | 02.1 |  |
| 21.8 | Artisan ledger: assigned work, agreed and actual charges, advances, payments, outstanding; pay several jobs together; no fixed dates | 🟡 Partly built | new 09.4 | Vendor account with charges and payments exists (older screen); advances and pay-several-jobs need checking. |
| 21.9 | Lining supplier monthly settlement | ⬜ Not built | new 09.4 |  |
| 21.10 | Material suppliers: immediate or credit purchases | ⬜ Not built | new 09.4 |  |
| 21.11 | Customer service charges and artisan costs kept separate | ✅ Built | 08.1 |  |
| CR1.30 | Weekly pay: amount typed − advance − leaves − other deductions = net (units removed in CR-2) | ✅ Built | 09.2 | Built; units removed (CR2.3). |
| CR1.31 | Monthly fixed pay: fixed − advance − leaves − other deductions = net | ✅ Built | 09.2 | Built. |
| CR1.32 | Vendors: manual total − advance paid − adjustments = net payable | ✅ Built | new 09.4 | Superseded by CR2.10 (Vendor payments page). |
| CR1.33 | Advances tracked with amount, date, mode, paid to; adjusted from pay | ✅ Built | 09.2 | Built: advance filled in automatically. |
| CR1.34 | Salary slip PDF with the Tasmia logo | ✅ Built | 09.2 | Built; uses the logo in Settings — the Tasmia logo file is still awaited. |
| CR1.35 | Sunday 3 pm in-app reminder to the owner if weekly wages are not entered | ✅ Built | 09.2 | Built: shown on the dashboard and the wages page. |
| CR2.3 | Salaries: no units anywhere; weekly wages = amount typed by hand | ✅ Built | 09.2 | Karigar weekly (units) report hidden with it. |
| CR2.10 | Accounts → Vendor payments: payables, debit notes, advances, payments, balances, statement; vendor master | ✅ Built | 09.4 |  |
| CR2.12 | Vendors can be deleted when they have no entries; Clear data removes vendors and their entries | ✅ Built | 09.4, 11.1 |  |
| CR3.7 | Cashbook: all entry buttons in one row; PDF and CSV at the top right | ✅ Built | 09.3 |  |
| CR3.8 | Cashbook calendar locked to today: any past day can be opened, never a future one | ✅ Built | 09.3 |  |
| CR3.9 | Cashbook: + Recurring deposit — lowers cash in hand, not an expense; own closing line; daily amount pre-filled from Settings | ✅ Built | 09.3 |  |

## Cashbook
Client §22 · 67% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 22.1 | All actual receipts and payments recorded automatically (customer, salaries, artisans, lining, materials, outside services, transport, refunds, expenses) | 🟡 Partly built | 09.3 | Customer payments, wages, advances, vendor payments, refunds and expenses flow in; lining and material supplier payments do not exist yet. |
| 22.2 | Each entry: date, category, description, amount, method, party, reference, employee, notes | ✅ Built | 09.3 |  |
| 22.3 | Manual receipts and expenses | ✅ Built | 09.3 |  |
| 22.4 | Unpaid expenses and liabilities kept apart from actual payments | ⬜ Not built | 09.3 | Only actual payments are recorded; no payables list. |
| 22.5 | Cash ↔ bank transfers not counted as income or expense | ✅ Built | 09.3 |  |
| 22.6 | Closing: opening = previous closing, cash received, paid, expected, counted, difference | ✅ Built | 09.3 |  |
| 22.7 | Reconcile UPI, card and bank transfers | 🟡 Partly built | 09.3 | Listed separately; no "verified" tick per mode. |
| 22.8 | Cheques: received, issued, pending clearance | ⬜ Not built | 09.3 |  |
| 22.9 | After closing, changes need authorisation and a reason | ✅ Built | 09.3 |  |

## Printing & export
Client §23 · 89% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 23.1 | Billing, payments, ledgers, measurement forms, job cards, bundle labels, planners, outward slips, lining statement, wages, cashbook: printable | ✅ Built | 10.1 |  |
| 23.2 | Customer profile / order history, design sheets, master records, QC & packing records, delivery acknowledgement, stock registers, supplier ledgers: printable | 🟡 Partly built | 10.1 | Several of these are on screen or CSV only. |
| 23.3 | Print preview, PDF, spreadsheet export | ✅ Built | 10.1 |  |
| 23.4 | Individual, selected, filtered and date-range printing | 🟡 Partly built | 10.1 | Individual and filtered; selected-records and date-range printing only on some registers. |
| 23.5 | Blank and completed measurement forms | ✅ Built | 05.3 |  |
| 23.6 | Professional layout; historical documents printable | ✅ Built | 10.1 |  |
| 23.7 | No internal costs or salaries on customer documents | ✅ Built | 10.1 |  |
| CR1.36 | Analytics: salary outflow by role and payments by vendor, 2–3 month trends | ✅ Built | new 10.2 | Built: added below the v4 owner reports. |
| CR1.37 | Owner payment report: weekly and monthly outflow (salaries, vendors, expenses) | ✅ Built | new 10.2 | Built. |

## Integration
Client §24 · 100% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 24.1 | Common customer, order, garment, material, transaction records; enter once | ✅ Built | new 04.5 |  |
| 24.2 | A blouse order creates: profile & history, garment file, delivery planner, allocation planner, material checklist, job card, ledger & cashbook (advance), PDF & WhatsApp | ✅ Built | new 04.5 |  |
| 24.3 | A blouse order creates: pending lining record and pending outside tasks (handwork, dyeing) | ✖️ Removed by client (CR-1) | new 04.5 | Lining / outside tasks no longer auto-created (material prep removed). |
| 24.4 | Records change only on an actual activity (requirement ≠ dispatch) | ✅ Built | new 04.5 |  |
| 24.5 | Registers generated from shared data, not separate entry | ✅ Built | new 04.5 |  |

## Data security
Client §25 · 50% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 25.1 | Central database synchronised across devices; individual accounts; simultaneous access | 🟡 Partly built | 11.2 | Central mode is coded but not demonstrated; the demo stores data in each browser. **Question:** Hosting choice and budget: Supabase (managed) or PocketBase (self-hosted)? |
| 25.2 | Automatic backups and restore | 🟡 Partly built | 11.2 | Manual export/restore exists; no automatic backup. |
| 25.3 | Secure photos and measurements; confidential finance and salary | 🟡 Partly built | 11.2 | Role permissions built; storage security depends on the hosting choice. |
| 25.4 | Activity history, modification history, authorised export | ✅ Built | 02.3 |  |
| 25.5 | Losing a device loses no data; sync and restore demonstrated before go-live | ⬜ Not built | 11.2 |  |

## Acceptance & rollout
Client §26, §27 · 50% complete

| ID | Client requirement | Status | PRD | Notes |
|---|---|---|---|---|
| 26.1 | Module-by-module review: functional / partial / to develop | ✅ Built | — | This register and the tracker. |
| 26.2 | Priorities: Critical (central DB, security, billing, customers, search) … Optional (QR, analytics, integrations) | ✅ Built | — | Used to order the pending work in the tracker. |
| 26.3 | 21 acceptance scenarios demonstrated before go-live | 🟡 Partly built | — | See the Acceptance sheet: most pass on the demo; multi-device sync, backup restore, material issue, lining settlement pending. |
| 26.4 | Manual registers retired only after accuracy is confirmed | ❓ Needs clarification | — |  **Question:** Parallel-run period: how many weeks should paper and software run side by side? |
| 27.1 | Use the measurement charts and additional requirements in the Google Drive folder | ❓ Needs clarification | 05.3 | The four supplied measurement charts are built in; the Drive folder has not been reviewed for further requirements. **Question:** Please share access to the Drive folder (or upload its files) so the remaining documents can be checked. |

## Questions for the client
These need an answer before the related point is built or changed.

| # | ID | Question | Status of point |
|---|---|---|---|
| 1 | 3.8 | Is "liking / style" mandatory for every garment, or only for blouses? | 🟡 Partly built |
| 2 | 4.9 | What is a "scheduled payment" — a date the customer promised to pay, or payments the studio must make? | 🟡 Partly built |
| 3 | 5.21 | What retention policy does the studio want (keep everything, or archive after N years)? | ❓ Needs clarification |
| 4 | 6.5 | Should alteration / service orders have their own bill book, or stay in BL / ST? | ✅ Built |
| 5 | 6.7 | Please confirm the measurement chart and charges for each extra category (from the Drive folder, §27). | 🟡 Partly built |
| 6 | 17.15 | Who may authorise delivery with an outstanding balance? | 🟡 Partly built |
| 7 | 25.1 | Hosting choice and budget: Supabase (managed) or PocketBase (self-hosted)? | 🟡 Partly built |
| 8 | 26.4 | Parallel-run period: how many weeks should paper and software run side by side? | ❓ Needs clarification |
| 9 | 27.1 | Please share access to the Drive folder (or upload its files) so the remaining documents can be checked. | ❓ Needs clarification |

## Acceptance scenarios (client §26)

| # | Scenario | Expected result | Status | Evidence / gap |
|---|---|---|---|---|
| 1 | Blouse and suit order | Separate bills under one customer profile | ✅ Built | t12.py: BL-2026 and ST-1201 for existing customers |
| 2 | Switching measurement modes | Existing values remain available | ✅ Built | Chart ⇄ diagram share one record |
| 3 | Searching previous customers | Historical measurements, bills and payments retrievable | ✅ Built | Global search + customer profile |
| 4 | Adding garments after billing | Relevant records update correctly | ✅ Built | Add garments → revision, planners update |
| 5 | Same-day urgent order | Immediate work allocation supported | 🟡 Partly built | Possible; no explicit same-day lane (see 12.7) |
| 6 | Outside bulk dispatch | Multiple garments assigned together | ✅ Built | t14.py: one slip, 6 garments |
| 7 | Partial outside receiving | Remaining items stay pending | ✅ Built | Inward with partial quantity |
| 8 | Master submission | Digital receiving acknowledgement recorded | ✅ Built | t14.py: received back → QC |
| 9 | Repeated alteration | Complete correction history retained | ✅ Built | Trial rounds and QC fail history |
| 10 | Delivery with outstanding balance | Garment and payment statuses independent | ✅ Built | Delivered with balance due |
| 11 | Customer instalment | Customer ledger and cashbook update | ✅ Built | t12.py: split payment → statement & cashbook |
| 12 | Weekly master salary | Cash and bank payments recorded correctly | ✅ Built | Part cash, part UPI |
| 13 | Monthly employee salary | Salary register and cashbook update | ✅ Built | Monthly run → cashbook |
| 14 | Flexible artisan payment | Remaining payable balance maintained | 🟡 Partly built | Vendor account; see 21.8 |
| 15 | Lining purchase | Accurate metre-wise calculation | ✅ Built | Metres × rate per entry |
| 16 | Material issue | Stock quantity updates correctly | 🟡 Partly built | Issue to garment works; bulk consumption missing |
| 17 | WhatsApp e-bill | Correct PDF sent and status recorded | 🟡 Partly built | PDF + WhatsApp opened, sent logged; attach is manual |
| 18 | Historical document printing | Complete, readable document | ✅ Built | Earlier bill versions reprint |
| 19 | Daily financial closing | Physical cash reconciliation accurate | ✅ Built | Carried forward = last counted cash |
| 20 | Multiple device access | Records remain synchronised | ⬜ Not built | Needs the central database (25.1) |
| 21 | Backup restoration | Business information recoverable | 🟡 Partly built | Manual export/restore; demo pending |
