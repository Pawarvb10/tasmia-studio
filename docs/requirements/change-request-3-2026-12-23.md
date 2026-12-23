# Change request 3 — client feedback round 3 (23-12-2026)

Source: Tasmia Designers' third round of feedback on v4.2, sent by Vishal Pawar on 23-12-2026; open points decided in chat the same day. Built in v4.3. Register points `CR3.1`–`CR3.9`.

**Rule from the owner (standing):** accommodate changes inside the existing screens as far as possible; do not redesign screens, because that confuses the users.

| # | Client feedback | Decision (Vishal Pawar) | Built in v4.3 | Register |
|---|---|---|---|---|
| 1 | Job card: remove Fabric | Remove the Fabric tab only | Fabric section gone; fabric photos are added in the Design tab; the Customer / Studio / Mixed choice stays | CR3.1 |
| 2 | Job card buttons (Overview … History): owner sets the order and drops what is not needed | — | Settings → Work items & bill no. → **Job card sections**: ↑ ↓ to reorder, tick to show; at least one stays; "Default order" resets | CR3.2 |
| 3 | History shows technical data (`design.versions: [{"v":1,…`) | Short lines with simple values | Each line: what happened, user, date-time; only plain old → new values (e.g. Bust 34 → 35); file removals name the file | CR3.3 |
| 4 | Billing tab: "Set price" confusing; additional charge not added to the itemised list | Simple item list | Columns: Work item / charge, Bill column, Units, Rate, Amount; "✎ Edit charges"; additional charges are added to the list and the bill (bug fixed) | CR3.4 |
| 5 | Replaced bill PDF says "Replaces T002" | Not on the customer copy | Removed from the PDF; the bill page keeps the record | CR3.5 |
| 6 | Materials already removed | OK | — | — |
| 7 | Share bill and receipt PDFs on WhatsApp | — | 💬 for each bill and each receipt on the bill page and in Invoices & receipts; phone → share menu with the PDF; computer → WhatsApp opens, PDF downloads | CR3.6 |
| 8 | Cashbook: + Expense and + Bank deposit apart from + Cash from bank / + Other receipt; PDF / CSV to the top right | — | One row of entry buttons; PDF and CSV top right | CR3.7 |
| 9 | Cashbook allows future dates | Any past date; calendar locked to today | Calendar max is today; "Next day" stops at today | CR3.8 |
| 10 | Recurring deposit money (common) — not an expense, but affects cash in hand | Beside bank deposit | **+ Recurring deposit** (account / agent and daily amount pre-filled from Settings); section b "Deposited to bank & recurring deposit"; closing line "− Recurring deposit"; left out of expenses in reports and the dashboard | CR3.9 |

## Verification
`test/t20.py` checks each point (27 checks); `t11`–`t19` still pass.
