# Change request 2 — client feedback round 2 (22/23-12-2026)

Source: Tasmia Designers' second round of feedback on v4.1, analysed with Vishal Pawar on 22-12-2026; decisions given in chat on 22/23-12-2026. Built in v4.2. Register points `CR2.1`–`CR2.15`.

**Rule kept from CR-1:** no design or layout changes; only menus rearranged and small wording changes. Removed modules are switched off, not deleted (Settings → Work items & bill no.).

| # | Client feedback | Decision (Vishal Pawar) | Built in v4.2 |
|---|---|---|---|
| 1 | Remove the Materials section | Remove from the screens, keep the code | Materials menu (stock, lining book) hidden; dashboard stock tile and material alerts removed |
| 2 | Remove Outside work | Remove completely | Menu, dashboard button and tile, Today lines and alerts removed; vendors moved to Accounts → Vendor payments |
| 3 | Master salary: remove "Unit" | Salary is entered by hand; keep the rest | No units anywhere: weekly wages = amount typed; salary master, wage entry, salary slip and CSV without units; karigar weekly (units) report hidden |
| 4 | Debtors in red | Customer accounts: amounts in red, keep "Show settled accounts" | Kept and checked |
| 5a | Dates | Bill / invoice date can never be in the future | Bill date is always today; payment, advance, expense and vendor dates in the future are refused |
| 5b | Mobile numbers | Never more than 10 digits | Typing stops at 10 digits (optional +91); shorter numbers refused — customers, staff, vendors |
| 5c | Measurements: Tab goes forward, need a way back in the same order | Add on-screen Previous / Next | Tab / Enter = next, Shift+Tab = previous; ‹ Previous / Next › buttons beside the diagram and the chart |
| 6 | WhatsApp bill sharing doesn't work | Fix the bug; share the PDF on phones; open WhatsApp + download on a computer; also in the web app | Bug: WhatsApp was opened only after the PDF was made, so the browser blocked it. Now: phones / installed app → share menu with the bill PDF; computer → WhatsApp opens from the tap, PDF downloads |
| 7 | Outstanding amounts in red | Dashboard Payments tile and list; every outstanding figure everywhere | Done on screens; the customer-facing bill PDF keeps the v4 format |
| 8 | Cashbook expenses; "Expected cash in drawer" | Expenses only on open days; rename to "Cash in hand" | Renamed; on a closed day + Expense shows disabled with the reason |
| 9 | (same as 3) | Remove units | See 3 |
| 10 | Manual vendor entries hard to find | Separate Accounts → Vendor payments: advances, payables, debit notes | New page: balances, all entries, per-vendor statement, vendor master; payables, debit notes (reason required), advances, payments (in the cashbook) |
| 11 | All terms & conditions on the bill | Fine if the owner can add them in the master | Settings → Shop setup → "Terms & conditions printed on every bill (one per line)", owner only; each line prints |
| 12 | Clear data doesn't clear vendors; vendors can't be deleted | Delete only if the vendor has no entries | Delete added (blocked when entries exist — make inactive); Clear data removes vendors and all vendor entries |
| 13 | Purpose of QC Due | Keep QC — needed for flow and status before delivery | Unchanged |
| 14 | Customer belongings | Hide the register, keep the per-article text | Register hidden (menu and bill page); belongings typed per job card print on the bill |
| 15 | Images: remove and add again; "Choose from gallery" and "Take photo" | Do it | Every image upload has both; in-app camera (switch, retake, use photo); remove (✕) on design images, also after approval (approval then needed again); Fabric tab shows fabric photos & swatches |

## Also fixed while verifying
- Thumbnail remove (✕) and draw (✏) buttons were never visible on images (they were wiped when the image loaded).
- The job card page's Fabric and Instructions tabs showed the overview instead (since the CR-1 review fix).

## Verification
`test/t19.py` checks each point above (40 checks); `t11`–`t18` still pass.
