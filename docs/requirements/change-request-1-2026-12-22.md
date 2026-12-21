# Change request 1 — client feedback of 22-12-2026

Applies on top of the baseline [client requirements of 28-11-2026](client-requirements-2026-11-28.md). Points removed here are marked **"removed by client (CR-1)"** in the [requirements register](REQUIREMENTS-REGISTER.md), not "not built". New points from this change request carry IDs `CR1.n`.

Status: **all questions answered (22-12-2026).** Mock-ups for review: [Tasmia Studio — new screens after change request 1](https://claude.ai/artifact/EDP6frNCGGLr6hq6vHFPAX) (dashboard, job card, measurements, invoice, planner & QC, pay, reports). Next: owner's review of the mock-ups → PRDs → build.

## Phase I objective (client)
Customer walks in → article → design finalised → measurements (or measurements first) → customer leaves with the bill, with no / part / full advance. The software must turn the job card into an invoice quickly and without mistakes.

## Removed or hidden (switched off, code kept — not deleted)
- **Work allocation**: allocation to masters, the dashboard "Allocate work" button, the master register.
- **Material preparation**: checklist and bundle labels.
- **Hand-over status updates**: received back, packing, location moves. Not practical to track by hand for now.
- **Automatic wages from completed work**: replaced by manual entry.
- **Article specifications and fitting preferences** on the job card (kept on the design paper, which is uploaded).
- **Referral name and referral discount** on the invoice.

## Kept / changed
- **Planner** stays: work planned or due per day, viewable date-wise, article-wise or order-wise. Tracking always uses the **internal date (customer delivery − 6 days)**. No master names.
- **QC**: a manual check per article — pass, or reject and return for rework with a tentative closure date. The QC screen shows the client's committed date and the internal date.
- **Delivered**: one tap on the invoice; delivered articles / orders leave the planner automatically.
- **Needs attention**: QC not done and internal date within the next 2 days, and rejected articles whose rework closure date is within the next 2 days. Monday is a holiday: Tuesday items also show on Saturday and Sunday. Urgent orders / articles highlighted.
- **Dashboard buttons**: New job card — Blouse, New job card — Suit, Record payment, Outside work, Find customer. Day / date and "Good morning, <user's name>".

## Job card → invoice
- **Job card = one article**, always. Unique internal code on the BL / ST series (continuing from BL-2026, ST-1201).
- **Invoice (bill) = one client per visit.** Articles booked together share one bill; a later visit gets a new bill. Numbers **TD-0001** onwards; the prefix "TD" is configurable in the owner's settings.
- Flow: select customer (smart search) → select article (smart search) → measurements → work items → design.
- **Work items** are clicked from a master list (client to share it). **Every cost is typed** by the user. An article is either itemised (cost = sum of its items) or has one overall price. Basic stitching is one of the itemised items for now. Fabric cost (studio-provided or mixed) is an itemised line with a typed cost.
- **Units**: costs are per unit. Pieces with different work → **Duplicate article** creates a second job card pre-filled from the first; only the differences are edited. Each piece then has its own QC and delivery date.
- Per article: fabric (customer supplied / studio provides / mixed), belongings taken, urgent flag, delivery date.
- **Design section as is**: sketch, cloth photos & references, draw sketch, embroidery and placement references, khaka tracing, other references, upload from the computer, customer-approval checkbox.
- Job card footer shows only: articles & pieces, subtotal, payable. No margins or internal / external costs.
- **Discount** kept.
- **Invoice**: list of job cards → generate / edit / preview; advance = part / full / none; balance shown; invoice-level committed delivery date; urgent articles marked with a small "U" and their own date in the notes; a fully urgent order marked "Urgent order". PDF and WhatsApp (WhatsApp Web for now).
- **Editing an issued invoice**: "Update invoice" cancels the old invoice and creates a new one with a new number, carrying all its details. The old one stays as cancelled, with the new invoice number saved against it (and the old number against the new) for traceability.
- **Non-cash payments**: transaction number, date and amount mandatory.

## Measurements
- By **gender**, not by article: **Women Top, Women Bottom, Men Top, Men Bottom**. Girl child / women / elderly use the women's charts; boy child / men / elderly use the men's.
- **Women Top** = the current Blouse and Kurti charts merged into one list. **Men's chart** split into Men Top and Men Bottom. Existing charts and images kept; female images never shown for men and vice versa.
- **Gender**: a field on the customer, pre-filled from salutation and relation; staff can change it. For a spouse, gender is always chosen by hand.
- **Always show the full chart**; staff fill what applies. Saved per customer and pre-filled on the next visit for updating.
- Existing article-wise measurements are merged into the four new charts.

## Customers & payments
- **One customer per person.** A mother and daughter = two customers linked by relation, each with their own job cards, bill and measurements.
- One payment can be split across several bills, including relatives' bills; several part payments against one invoice.
- Same mobile number within a family: warn, but allow saving.

## Employees & pay
- Employee master as is, plus optional KYC documents (PDF, JPEG, PNG…), up to 10 MB per file, visible to the owner only.
- **Unit-based (weekly)**: number of units **and** the overall amount both typed by hand (each piece's rate differs with complexity; no rate master) − advance (editable) − leaves (manual amount) − other deductions = net payable.
- **Fixed salary (monthly)**: fixed amount − advance (editable) − leaves (manual) − other deductions = net payable.
- **Vendors**: total (manual) − advance paid − adjustments = net payable.
- Advances tracked with amount, date, mode and who it was paid to; the advance to adjust is **filled in automatically** from advances paid (editable).
- Salary slips with the Tasmia logo (logo file to be shared).
- **Reminder to the owner**: in-app notification on Sunday from 3 pm if weekly wages are not entered. Automatic WhatsApp sending would need the paid WhatsApp Business API and a scheduled service — not for now.

## New reports
- Salary outflow by role and payment outflow by vendor — trends over 2–3 months, to prepare for the season.
- Owner's payment report: weekly and monthly outflow (salaries, vendor payments, other expenses).

## Decisions log
| # | Question | Decision (22-12-2026) |
|---|---|---|
| 1 | Hide or delete removed modules | Hide (switched off, code kept) |
| 2 | Marking ready / delivered | Manual QC pass / reject per article; Delivered tap on the invoice |
| 3 | Baseline document | 28-11-2026 stays the baseline; CR-1 points marked "removed by client" |
| 4 | Numbering | Job card per article on BL / ST series; invoice per client per visit, TD-0001, prefix configurable |
| 5 | Stitching charge | An itemised work item for now; articles may also have one overall price |
| 6 | Costs | Work items clicked from a master (client to share); every cost typed |
| 7 | Units | Cost per unit; different work → Duplicate article (one job card each) |
| 8 | Studio fabric | Itemised line with typed cost |
| 9 | Discount / referral | Discount kept; referral name and referral discount removed |
| 10 | Delivery date on invoice | Invoice-level committed date; urgent articles "U" with own date in notes; "Urgent order" if all |
| 11 | Editing an issued invoice | Cancel and reissue with a new number; references kept both ways |
| 12 | Non-cash advance | Transaction no., date and amount mandatory |
| 13 | Women Top | Blouse + Kurti charts merged into one list |
| 14 | Men's chart | Split into Men Top and Men Bottom |
| 15 | Gender | Pre-filled from salutation / relation; spouse chosen by hand |
| 16 | Chart display | Always the full chart |
| 17 | Existing measurements | Merged into the four new charts |
| 18 | Family payments | One payment across several bills (incl. relatives'); several part payments per invoice |
| 19 | Shared mobile in family | Warn but allow |
| 20 | Unit-based pay | Units and overall amount typed by hand |
| 21 | Sunday reminder | In-app notification only, for now |
| 22 | Planner date | Internal date (delivery − 6) always; client date shown at QC |
| 23 | Rework in Needs attention | Yes — closure date within 2 days (Tuesday also shown on Sat / Sun) |
| 24 | Bill format | **Keep the v4 bill format exactly** (header, bill to, order details with charge columns, summary, payment details, notes, footer). Only: TD bill number, one line per job card with its BL / ST code, "U" for urgent articles, referral removed |
| 25 | Advance in wages / salaries | **Auto-filled from the advances already paid** (Advances register), still editable; the rest stays due |
| 26 | Everything else | **No changes** to any other module or function, reports included. New outflow reports are added below the existing owner reports |

## Still to receive from the client
- Master list of work items (Astaar, dyeing, laces, latkan, buttons, embroidery, stitching, fabric…).
- Tasmia logo file for salary slips and invoices.
