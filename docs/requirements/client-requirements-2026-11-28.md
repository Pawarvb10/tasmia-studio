# Client requirements — Tasmia Designers, 28-11-2026 (reference copy)

> **Source of truth for every PRD and every build.** Original PDF: [TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf](TASMIA_DESIGNER_new_software_requirements_28-11-26.pdf) (73 pages, 28 sections).
> This is the text of the PDF, kept so it can be searched and quoted. If the two ever differ, the PDF wins.
> Every PRD cites the sections it implements as `§N.n`, using the numbering in [REQUIREMENTS-REGISTER.md](REQUIREMENTS-REGISTER.md).

```text
TASMIA DESIGNERS

CUSTOMISATION MANAGEMENT SOFTWARE

01. PROJECT OBJECTIVE
The proposed software should digitalise the existing operational and financial processes of Tasmia Designers while
maintaining the studio's established working methods.
The primary objective is to develop a centralised, user-friendly management system that reduces manual paperwork,
eliminates repetitive data entry and improves operational efficiency.
Key Business Objectives
   •   Operational Efficiency: Reduce the time spent maintaining multiple physical diaries and registers.
   •   Process Integration: Connect billing, measurements, production, materials, delivery and accounts.
   •   Data Accessibility: Ensure immediate access to current and historical business records.
   •   Production Accountability: Maintain accurate records of garment movements and work allocation.
   •   Financial Accuracy: Streamline customer payments, salaries, supplier accounts and daily financial reconciliation.
   •   Customer Experience: Provide professional digital bills, payment acknowledgements and timely communication.
   •   Document Management: Ensure all essential records are searchable, printable and downloadable.
   •   Data Security: Maintain secure, centralised and recoverable business information.

2. USER ACCESS AND PERMISSION MANAGEMENT
Existing Functionality
The existing software provides user-related settings, worker profiles and individual task management.
Key Strengths
   •   Individual responsibilities can be identified.
   •   Worker assignments can be monitored.
   •   Administrative functions can be managed separately.
Required Enhancements
Software access should be restricted exclusively to the following users:
 User Category        Access Requirements

 Owner                Complete operational, financial and administrative access

 Manager              Complete operational management and authorised financial access

 Studio Employees Access according to assigned responsibilities

Operational Restrictions

   •   Masters and karigars will continue maintaining their existing physical diaries.
   •   Outside artisans and suppliers will not operate the software.
   •   Studio employees will maintain all digital work allocation, receiving, production and payment records.
   •   Printable job cards, measurement sheets and design instructions should support existing physical working methods.
   •   Separate master, karigar and artisan applications are not required

       Permission Controls
The owner should control employee access to sensitive information, including salaries, supplier costs, business profitability,
discounts, transaction modifications and administrative settings.

3. USER INTERFACE AND SOFTWARE NAVIGATION
Existing Functionality
The existing software provides a detailed dashboard with multiple operational modules, production information, reports and
alerts.
Key Strengths
   •   Comprehensive operational overview.
   •   Availability of detailed information.
   •   Visibility of production delays and business activities.
Required Enhancements
The software interface should be simplified to improve accessibility and reduce unnecessary navigation.

Recommended Software Structure

 Main Module        Functional Scope
 Dashboard          Daily tasks and operational priorities
 Orders & Billing Blouse bills, suit bills and service orders
 Customers          Customer profiles and historical records
 Planners           Delivery and work allocation schedules
 Production         Material preparation, masters and garment completion
 Outside Work       Artisan and external service management
 Materials          Linings, stitching materials and accessories
 Accounts           Customer payments, salaries, expenses and reconciliation

Advanced reports, configuration settings and administrative functions should remain separately accessible.

Interface Requirements
   •   Clean and uncluttered screen layouts.
   •   Clearly visible action buttons.
   •   Minimum scrolling and navigation steps.
   •   Expandable sections for detailed information.
   •   Editable dropdown menus.
   •   Automatic calculations.
   •   Quick photograph uploading.
   •   Draft-saving functionality.
   •   Mobile, tablet and desktop compatibility.
   •   Relevant fields displayed according to the selected garment or activity.
Only essential information should be mandatory during routine operations.

4. DAILY OPERATIONS DASHBOARD

Existing Functionality
The dashboard displays order information, production targets, pending activities, financial figures and delivery risks.
Key Strengths
   •   Highlights delayed and urgent work.
   •   Provides visibility of upcoming deliveries.
   •   Helps monitor production progress.
Required Enhancements
The primary dashboard should function as a daily operational task centre.

Daily Priority Indicators
 Operational Area      Information Required
 Deliveries            Today's, tomorrow's and upcoming deliveries
 Work Allocation       Blouse and suit assignments due
 Material Preparation Pending linings, fabrics and accessories
 Pre-Production        Pending paper cutting, embroidery and dyeing
 Outside Work          Items to be dispatched, received and overdue
 Production            Master-wise pending and completed work
 Completion            Master submissions, quality checks and packing
 Customer Service      Customers to inform, trials and alterations
 Finance               Outstanding payment follow-ups and scheduled payments
 Materials             Low-stock and purchase requirements

Each dashboard indicator should open its corresponding detailed work list.
Frequently used actions such as new billing, customer search, payment entry, work allocation and outside work receiving
should be directly accessible.
Detailed business analytics should remain within the owner's reporting section.

5. CUSTOMER RELATIONSHIP MANAGEMENT AND HISTORICAL DATABASE
Existing Functionality
The software provides customer profiles, family member selection, previous measurements and garment-related records.
Key Strengths
   •   Existing customer information can be reused.
   •   Multiple family members can be associated with one customer.
   •   Individual garment records can be maintained.
Required Enhancements
A permanent customer database should be maintained.

Customer Information Structure

Information Category Required Records
Customer Details         Name, contact numbers, WhatsApp number and address
Family Profiles          Individual family members and garment requirements
Order History            Current, completed and previous orders
Measurements             Dated measurement sets and fitting preferences
Design History           Approved sketches, photographs and specifications
Alterations              Previous fitting issues and correction records
Customer Belongings      Reference items received and returned
Financial History        Bills, payments, credits and outstanding balances
Communication            Telephone calls, WhatsApp messages and follow-ups
Important Notes          Permanent customer preferences and instructions

Billing may remain under the primary customer while measurements and garment records are maintained separately for
each family member.
Duplicate customer profiles should be prevented wherever possible.

Universal Search and Record Retrieval
A comprehensive search facility should be available throughout the software.
Search parameters should include:
   •   Full or partial customer name.
   •   Primary or alternate contact number.
   •   Family member name.
   •   Bill number or garment identification number.
   •   Garment description, category or fabric colour.
   •   Order date, delivery date or selected date range.
   •   Master or artisan name.
   •   Payment amount, date, method or transaction reference.
Completed and delivered orders should remain accessible.
For example, when a customer returns after several years, searching their name or mobile number should provide immediate
access to previous bills, payments, measurements, designs and alterations.
Historical records must remain available according to authorised access and the studio's data retention policy.

6. ORDER MANAGEMENT AND FLEXIBLE BILLING
Existing Functionality
The existing software provides new order creation, garment selection, billing, garment costing and customer payment
information.
Key Strengths
   •   Multiple garments can be associated with one order.
   •   Individual garment details can be maintained.
   •   Billing can be connected to production information.

Required Enhancements

Separate Billing Categories
Tasmia currently maintains separate physical bill books for blouses and suits.
This arrangement should be retained digitally.
   •   Separate blouse bill numbering and register.
   •   Separate suit bill numbering and register.
   •   Multiple garments under a single bill.
   •   Multiple bills connected to one customer account.
   •   Standalone alteration orders.
Customer information should not require repeated entry when creating both blouse and suit bills.
Customisable Garment Categories
The system should support blouses, suits, tops, bottoms, kurtis, pants, Patiala, Anarkali, lehengas, jackets, one-piece dresses,
frocks, gowns, petticoats, dupattas, kurtas, Modi jackets, Jodhpuris, sherwanis and other applicable garments.
Authorised users should be able to add additional categories.

Flexible Charge Configuration

 Charge Category        Applicable Charges
 Stitching              Basic stitching, patterning
 Embroidery             Handwork, Ari work and Machine work
 Fabrics                Blouse, top, bottom, dupatta and other fabrics
 Supporting Materials Lining, trims and accessories
 Decorative Details     Dori, hangings, tassels and additional accessories
 Saree Services         Fall and picco, tassels, joints, net and finishing
 Dupatta Services       Picco, tassels and finishing
 External Services      Dyeing, steampressing, dry wash and polishing
 Alterations            Paid, free and standalone alterations
 Additional Charges     Delivery charges and miscellaneous services

An Other / Custom Charge option must be available for entering additional descriptions, quantities, rates and amounts.
Frequently used charges should be available as editable presets rather than compulsory fixed prices.

Illustrative Billing Format
TASMIA DESIGNERS
CRAFTED WITH CARE, WORN WITH LOVE

    Address: Pune, Maharashtra
    Phone: 9156011330
    Email: tasmiadesigners07@gmail.com

INVOICE

Invoice No: TD-1001
Date: 04-04-2026
Customer Name: Sadaf Pathan
Phone Number: 9145037013

Order Details

 Sr.No

             Item         Basic     Patterning    Work     Hangings   Fabric    Dyeing     Alterations   Saree Fall   Tassel’s   Steam   Drywash   Others   Total
          Description   Stitching    Charge      Charges               Cost    Charges )                 & Picco                 Press

   1.     Red Blouse      1650         650        6500       1850     1650         -            -             -          -         -        -        -      12,300

   2.    Green Blouse     2250         650          -         -         -          -            -             -          -         -        -        -      2900

         Subtotal                                                                                                                                           12,250

Summary

 Particulars              Amount (₹)

 Subtotal                 12,250

 Discount                 250

 Total Amount             12,000

Payment Details

 Particulars          Amount (₹)       Mode of Payment   Date

 Advance Paid         5,000            UPI               04-04-2026

 Remaining Paid       7,000            Cash              09-04-2026

 Total Paid           12,000

 Balance Due          0

Notes

    •       Delivery Date: 09-04-2026

    •       Trial Date: 07-04-2026

    •       Special Instructions: Bridal order

Thank You for Choosing Tasmia Designers

The software should automatically calculate garment totals, additional charges, quantity-based rates, discounts, applicable
taxes, advances and outstanding balances.
Order Amendments and Additional Garments
Customers frequently bring additional garments after confirming an existing order.
The software should support:
   •   Adding garments to existing orders.
   •   Adding or modifying service charges.
   •   Adding paid or free alterations.
   •   Recording additional advances.
   •   Changing individual garment delivery dates.
   •   Applying authorised discounts.
   •   Cancelling items with a documented reason.
Original billing and payment records should remain available. Revised documents or appropriate invoice adjustments
should be generated wherever necessary.

7. DIGITAL BILLING AND WHATSAPP INTEGRATION

Existing Functionality
The software provides billing, communication options and selected printing facilities.
Key Strengths
These features provide a foundation for digital customer communication and paperless billing.
Required Enhancements
Electronic Bill Generation
The software should generate a professionally formatted PDF bill containing:
   •   Tasmia Designers branding and contact details.
   •   Customer information.
   •   Bill category, number and date.
   •   Itemised garment and service descriptions.
   •   Individual charges and quantities.
   •   Total amount and applicable discounts
   •   Advance received and payment method.
   •   Outstanding balance.

  •   Promised delivery date.
  •   Customer reference belongings received.
  •   Studio terms and conditions.

Required Billing Actions

Action               Function

Preview Bill         Verify information before issuing

Print Bill           Generate a physical bill

Download PDF         Save the electronic document

Send on WhatsApp Send the bill to the customer's registered number

Send Updated Bill    Share revised billing information

Previous Bills       Retrieve earlier bill versions

8. INDIVIDUAL GARMENT FILE
Existing Functionality ; The existing garment file provides separate sections for measurements, designs, materials,
production, trials, quality checking, billing and history
Required Enhancements
Garment File Section Information Required
Identification           Customer name, bill number and description
Fabric Details           Source, colour, photograph, quantity and condition
Measurements             Selected measurement set and fitting instructions
Design Specifications    Approved sketch, photographs and technical details
Material Requirements Linings, trims, cups and accessories
Production               Assigned master, work stages and deadlines
Outside Work             Artisan details and outward/inward records
Physical Location        Current garment or bundle location
Trials and Alterations   Fitting observations and correction instructions
Completion               Master submission, quality check and packing
Delivery                 Collection, dispatch and delivery information
Billing                  Garment charges and associated bill
History                  Previous activities and modifications

The most important garment information should be immediately visible, while additional information should remain
accessible through organised expandable sections.

9. DUAL MEASUREMENT MANAGEMENT SYSTEM
Existing Functionality
The software provides detailed illustrated measurement forms with visual body and garment references.
Previous measurement selection is also available.
Key Strengths
   •   Visual guidance improves understanding of measurement positions.
   •   Front and back references are useful for designers.
   •   Previous measurements can be reused.
   •   Different garment categories support different measurement requirements.
Required Enhancements
Two measurement entry methods must be available.

Method A – Illustration-Based Measurement Entry
The existing illustrated measurement system should be retained.
It should include:
   •   Measurement terminology.
   •   Visual measurement positions.
   •   Front and back garment references.
   •   Individual measurement input fields.
   •   Measurement units.
   •   Additional explanations wherever required.
Method B – Tasmia Measurement Chart
Tasmia's own traditional measurement charts should be incorporated in a compact table format.
The original measurement names, sequence and technical terminology should be retained.
The actual measurement fields should follow the charts supplied by Tasmia.
Unified Measurement Database
Both measurement methods should use the same underlying data.
Entering a measurement through either method should automatically update its corresponding field in the other method.
Employees should be able to switch between both modes without losing or re-entering information.

Technical Requirements
  •   Garment-specific measurement templates.
  •   Separate top and bottom measurements where applicable.
  •   Measurement dates and sources.
  •   Previous and current measurement comparison.
  •   Individual family member measurement records.

10. DESIGN DOCUMENTATION AND TECHNICAL SPECIFICATIONS
Existing Functionality
The software provides digital sketching, design catalogue selection, photograph uploading, design approval and special
instructions.
Key Strengths
   •   Garment designs can be recorded digitally.
   •   Approved designs can be connected to production.
   •   Reference photographs improve technical understanding.
   •   Important instructions can be highlighted.
Required Enhancements
Design Documentation
The system should allow employees to:
   •   Draw garment designs digitally.
   •   Photograph handwritten sketches.
   •   Upload multiple reference photographs.

Technical Design Specifications
Relevant garment specifications should include neckline, sleeves, pattern, opening, padding, lining, embroidery, border
placement, motif placement, dori, hangings and finishing etc requirements.
Fabric Classification
The system should distinguish between customer-provided fabric, Tasmia-provided fabric and fabric purchased specifically
for an order.
Different fabric components should be recorded separately, including blouse fabric, top fabric, bottom fabric and dupatta
fabric etc….

Special Instructions Management
Important notes should be categorised according to their purpose.
 Instruction Category Examples
 Customer Preferences Comfortable fitting, preferred neckline
 Measurements            Extra allowance, fitting requirements
 Design                  Pattern, sleeves and openings etc..
 Cutting                 Motif and border placement
 Embroidery              Work type, colour, materials and placement
 Stitching               Hooks, padding, seams and finishing
 Alterations             Specific fitting corrections
 Packing                 Accessories and reference belongings
 Delivery                Collection arrangements
 Payment                 Instalments and agreed payment terms
Critical instructions should automatically appear on relevant garment records and printable job cards.
Internal instructions should remain separate from customer-facing information.

11. CUSTOMER-OWNED MATERIALS AND REFERENCE BELONGINGS

Current Operational Requirement
Customers frequently provide reference sarees, sample blouses, measurement garments, suits, tops, bottoms and other
belongings.
These items are currently mentioned manually on bills to ensure their safe return.

Required Enhancements
A dedicated customer belongings register should be incorporated.

Required Record Fields
   •   Item description and quantity.
   •   Photograph, where applicable.
   •   Purpose of receiving the item.
   •   Date received.
   •   Existing condition or damage.
   •   Related bill and garment.
   •   Current physical location.
   •   Person holding the item.
   •   Return status and date.
   •   Employee confirming the return.
Reference belongings should remain separate from chargeable garments.
These items should automatically appear on the customer acknowledgement and relevant packing checklist.
A warning should appear if any customer belongings remain unreturned at final delivery.
Partial return of belongings should also be supported.

12. AUTOMATED DELIVERY AND WORK ALLOCATION PLANNERS
Existing Functionality
The software provides production target dates, expected dates, actual completion dates, delivery tracking and delay
warnings.
Key Strengths
   •   Production deadlines can be monitored.
   •   Delays can be identified.
   •   Planned and actual completion dates can be compared.
Required Enhancements
Tasmia's existing three-planner system should be retained digitally.
Required Planners
   1. Delivery Planner.
   2. Blouse Work Allocation Planner.
   3. Suit Work Allocation Planner.

Automatic Work Allocation Calculation
The standard work allocation date is six days before the promised delivery date.
 Garment Delivery Date Work Allocation Date

 Blouse     5 December       29 November

 Suit       10 December      4 December

Once a delivery date is entered, all applicable planner entries should be automatically generated.

Planner Information
Each planner should display customer name, bill number, contact number,garment description, quantity, assigned master,
work allocation date, delivery date, pending materials, outside work status and important instructions.

Scheduling Flexibility
   •   Manual date adjustments for complex garments.
   •   Studio holiday considerations.
   •   Urgent and same-day orders.
   •   Specific delivery times.
   •   Postponed deliveries.
   •   Individual garment deadlines.
   •   Additional garments added after booking.
Changes in delivery dates should automatically update relevant planners while retaining the original promised date.
Date-wise, master-wise, garment-wise and status-wise filtering should be available.

13. MATERIAL PREPARATION AND BUNDLE MANAGEMENT
Existing Functionality
The software provides material-related information and configurable garment requirements.
Key Strengths
Materials and preparatory activities can be associated with individual garments.
Required Enhancements
Material Readiness Checklist
Each garment should have an applicable preparation checklist covering:
   •   Main fabric.
   •   Lining.
   •   Cups and padding.
   •   Piping and trims.
   •   Hooks, buttons and zips.
   •   Dori and hangings.
   •   Decorative and other required accessories.
Material statuses should distinguish required, available, to be purchased, swatch given, received and added to bundle.

Pre-Stitching Requirements
Activities such as paper cutting, khaka preparation, embroidery, dyeing and fabric purchasing should be scheduled before
the work allocation date.
Applicable requirements should automatically originate from the confirmed garment specifications.
Incomplete activities should generate relevant warnings.
Physical Bundle Identification
The software should generate printable bundle labels containing:
   •   Customer name.
   •   Bill number.
   •   Garment identification and description.
   •   Work allocation date.
   •   Promised delivery date.
   •   Assigned master, where applicable.
   •   Important instructions.
The current physical location and readiness status of every bundle should remain visible.

14. MASTER ALLOCATION AND PRODUCTION MANAGEMENT
Existing Functionality
The software provides worker profiles, task lists, production boards, configurable workflows and production deadlines.
Key Strengths
   •   Master assignments can be monitored.
   •   Production stages can be configured.
   •   Pending and completed work can be identified.

Required Enhancements
Master-Wise Digital Work Register
Each master should have an individual register maintained by studio employees.
The register should contain:
   •   Master name and specialisation.
   •   Assigned garments.
   •   Customer and bill references.
   •   Work allocation date.
   •   Expected completion date.
   •   Pending work.
   •   Completed and submitted work.
   •   Correction and alteration work.
The manager should retain control over master allocation.
Bulk allocation should be available for multiple garments.
Cutting masters and stitching karigars should be recorded separately wherever applicable.

Printable Master Job Cards
Job cards should include measurements, fabric photographs, approved designs, cutting instructions, stitching instructions
and production deadlines.
Standard Blouse Workflow
Order Confirmation → Material Preparation → Required Paper Cutting and Outside Work → Master Allocation → Cutting
→ Stitching → Outside Hemming and Hook-and-Eye Work → In-House Finishing and Hangings → Pressing → Master
Submission → Quality Check → Packing → Customer Notification → Trial and Alterations → Delivery.
Standard Suit Workflow
Order Confirmation → Material Preparation → Required Pre-Stitching Activities → Master Allocation → Cutting →
Stitching → In-House Finishing → Pressing → Master Submission → Quality Check → Packing → Customer Notification
→ Trial and Alterations → Delivery.
Service-Only Workflow
Receive Item → Assign Service → Receive Completed Work → Quality Check → Packing → Customer Notification →
Delivery.
Production stages should remain optional, configurable and repeatable.
The system should not require unnecessary stages or excessive status updates for simple garments.

15. OUTSIDE WORK AND SERVICE PROVIDER MANAGEMENT
Existing Functionality
The software provides vendor profiles, outside work records and production-related service tracking.
Key Strengths
   •   External work can be associated with garments.
   •   Service providers and pending work can be monitored.
   •   Outside costs can be recorded.

Required Enhancements
The outside work module should follow Tasmia's actual vendor arrangements.
Service Provider Configuration
 Service Category                         Allocation Method

 Dry Wash and Steam Press                 One fixed service provider

 Fall and Pico                            One fixed service provider

 Handwork and Specialised Embroidery Selection from three to four artisans

 Aari and Machine Work                    Selection from applicable artisans

 Dyeing                                   Applicable service provider

 Hemming and Hook-and-Eye Work            Applicable service provider

 Outside Alterations                      Selection as required

 Other Services                           Custom service provider

Fixed service providers should automatically appear when their service is selected.
Multiple artisans should be available through a dropdown.
Default selections should remain editable when required.

Outward Movement Record
When garments or materials are physically dispatched outside, the system should record:
   •   Customer name and bill number.
   •   Garment identification and description.
   •   Service required.
   •   Assigned service provider.
   •   Quantity and items given.
   •   Design references and photographs.
   •   Paper cutting
   •   Reference belongings.
   •   Special instructions.
   •   Outward date.
   •   Expected return date.
   •   Agreed service charges.
   •   Responsible employee.

Inward Movement Record
When garments are received back, employees should record:
   •   Actual receiving date.
   •   Quantity received.
   •   Pending quantity.
   •   Quality condition.
   •   Work completion status.
   •   Corrections required.
   •   Actual service charges.
   •   Current garment location.
   •   Receiving employee.
Bulk and Partial Receiving
The system should support dispatching and receiving multiple garments belonging to different customers….For example, if
ten sarees are sent for fall and pico and seven are received, the remaining three should automatically remain pending.
Service Provider Registers: Individual digital registers should be generated for each artisan or vendor.
A provider performing multiple services should have one consolidated register with service-wise filters.
The system should distinguish a pending outside work requirement from an item physically dispatched.

16. MASTER SUBMISSION, QUALITY ASSURANCE AND PACKING
Existing Functionality
The software provides garment completion, quality-checking and delivery readiness features.
Key Strengths
Completed production activities can be connected to final inspection.
Required Enhancements
Digital Master Handover
When a master submits completed garments, studio employees should record:
   •   Master name.
   •   Customer and bill details.
   •   Garment description and quantity.
   •   Submission date and time.
   •   Receiving employee.
   •   Garment condition.
   •   Pending requirements or important notes.
Master submission should not automatically indicate final readiness.

Quality Assurance:The quality checklist should include applicable checks relating to:
   •   Approved design and pattern.
   •   Fabric and colour.
   •   Measurement requirements.
   •   Neckline and sleeve specifications.
   •   Embroidery and motif placement.
   •   Stitching and internal finishing.
   •   Hemming and fasteners.
   •   Dori, hangings and accessories.
   •   Pressing.
   •   Special customer instructions.
If corrections are required, the garment should be reassigned with specific instructions and a completion deadline.
Packing Verification
The packing process should verify all garments, billed services, accessories, sample garments, customer reference
belongings, remaining fabric and bill copies.
The package number and physical storage location should be recorded.
Partial packing should be supported where only some garments are ready.

17. CUSTOMER COMMUNICATION, ALTERATIONS AND DELIVERY
Existing Functionality
The existing delivery tracker provides customer contact details, delivery status, call and message options and outstanding
balances.
Trial and alteration records are also available.
Key Strengths
Customer communication, fitting corrections and delivery commitments can be associated with individual orders.
Required Enhancements
Customer Communication
Editable WhatsApp message templates and telephone call records should be available for order confirmations, trial
reminders, ready-for-collection notifications, delivery changes, alteration completion, payment reminders and home
deliveries.
Communication history should include the date, responsible employee, customer response and applicable follow-up date.

Flexible Alteration Management
 Alteration Scenario             Required Function

 Minor Alteration                Immediate correction

 Major Alteration                Scheduled completion date

 Repeat Alteration               Additional trial and correction record

 Standalone Alteration           Separate service order

 Old Garment with New Order Addition to an existing bill

 Free Alteration                 Record work at zero charge

 Paid Alteration                 Add applicable charges

 Outside Alteration              Connect to outside work register

Each alteration should contain garment details, fitting issues, correction instructions, assigned person, expected completion
date, actual completion date and charges.
Previous alteration records must remain available.

Delivery Management
The system should support:
   •   Complete and partial deliveries.
   •   Studio collection.
   •   Home delivery through Porter or another provider.
   •   Delivery before or after payment.
   •   Delivery with authorised outstanding balances.
Home delivery records should contain the delivery address, contact number, booking reference, dispatch details, delivery
charges and receiving confirmation.
Direct Porter integration is optional.
Garment delivery status and financial payment status must remain independent.

18. STITCHING MATERIALS AND ACCESSORIES INVENTORY
Existing Functionality
The software contains material management features.
Key Strengths
Material requirements can be connected to individual garment production.
Required Enhancements
A practical internal inventory system is required for customisation-related materials.

Material Classification
Category                  Examples

Lining and Interlining    Lining, canvas, buckram and fusing

Padding                   Blouse cups, foam and padding materials

Stitching Materials       Threads and related consumables

Fasteners                 Hooks, eyes, buttons and zips

Trims                     Piping, lace, elastic and borders

Decorative Accessories Dori, hangings, tassels and latkans

Embroidery Materials      Zari, beads, pearls, cutdana and sequins

Saree Materials           Fall, net and finishing materials

Packing Materials         Garment bags, covers and labels

Inventory Record Requirements
The stock register should contain material name, category, colour, size, specification, opening stock, purchased quantity,
issued quantity, returns, wastage, available stock, purchase rate and supplier details.
Measurement units should include metres, pieces, pairs, sets, packets, reels, cones, grams and custom units.
Decimal quantities must be supported.

Purchase and Consumption Management
Purchases should automatically update stock quantities and supplier accounts.
Customer-specific or expensive materials should support garment-wise consumption.
Commonly used materials should support bulk consumption to avoid recording every minor accessory individually.
Minimum stock levels and replenishment reminders should be available.
Customer-owned materials should remain separate from studio-owned stock.
Retail inventory management is outside the scope of this proposal.

19. DIGITAL LINING BOOK AND MONTHLY SETTLEMENT
Current Operational Requirement
Tasmia maintains a separate physical lining book.
The lining supplier collects fabric swatches, purchases matching linings and returns them to the studio.
Different lining varieties are recorded according to their metre-wise quantities and rates, and the supplier is paid monthly.
Required Enhancements
Lining Requirement Tracking
The system should maintain customer details, bill number, garment description, lining type, required colour, estimated
quantity, date swatch given, supplier, receiving date and actual metres received.
Bulk swatch collection and bulk receiving should be supported.
Metre-Wise Purchase Register
  Date     Lining Type Colour Metres Rate/Metre Amount

  24 Nov Type A           Red       2.50      ₹80           ₹200

  25 Nov Type B           Green     1.50      ₹120          ₹180

  26 Nov Type C           Black     2.00      ₹150          ₹300

  Total                             6.00                    ₹680

 The categories and rates shown above are illustrative.
The actual lining categories should follow Tasmia's existing lining book.
The software should automatically calculate actual metres multiplied by the applicable purchase rate.
Historical purchase rates must remain unchanged when new rates are introduced.
Monthly Supplier Statement
The statement should automatically calculate:
   •   Lining-type-wise and colour-wise quantities.
   •   Total metres purchased.
   •   Individual purchase rates.
   •   Monthly purchase value.
   •   Previous outstanding amount.
   •   Returns and adjustments.
   •   Advance payments.
   •   Amount paid.
   •   Remaining payable balance.
Monthly payments should support cash, bank transfer, partial settlements and carried-forward balances.
The lining register, stock records and supplier account should be interconnected.

20. CUSTOMER PAYMENT AND RECEIVABLE MANAGEMENT
Existing Functionality
The software provides advance payment, balance amount and billing-related financial information.
Key Strengths
Customer payment status can be associated with individual bills.
Required Enhancements
Tasmia follows flexible customer payment arrangements rather than a compulsory advance-and-final-payment system.
Supported Payment Arrangements
   •   Orders with or without advance payments.
   •   Multiple advances and instalments.
   •   Partial and full payments.
   •   Payments before or after delivery.
   •   Payments against multiple bills.
   •   Payments against previous outstanding amounts.
   •   Customer credits and refunds.
Payment Methods
Cash, UPI, card, cheque, bank transfer and mixed payment methods should be supported.

Consolidated Customer Ledger
Every customer should have a consolidated financial account covering all blouse bills, suit bills, additional charges,
payments, credits and outstanding amounts.
Illustrative example:
 Date       Customer Name Bill No.   Particulars              Bill Amount (₹) Payment Received (₹) Payment Adjusted Against
 01/11/2026 Samina Khan    BL 2423 Bill                       5,600          —                     —
 03/11/2026 Samina Khan    BL 2428 Bill                       12,000         —                     —
 05/11/2026 Samina Khan    BL 2435 Bill                       8,400          —                     —
 05/11/2026 Samina Khan    ST 3132   Bill                     8,500          —                     —
 07/11/2026 Samina Khan    ST 3140   Bill                     15,500         —                     —
                                     Total Billing            50,000
 07/11/2026 Samina Khan    —         1st Instalment – Cash    —              10,000                BL 2423 – ₹5,600; BL 2428 – ₹4,400
 12/11/2026 Samina Khan    —         2nd Instalment – UPI     —              15,000                BL 2428 – ₹7,600; BL 2435 – ₹7,400
 20/11/2026 Samina Khan    —         3rd Instalment – UPI     —              5,000                 BL 2435 – ₹1,000; ST 3132 – ₹4,000
                                     Total Payment Received                  30,000
                                     Outstanding Balance      20,000                               ST 3132 – ₹4,500; ST 3140 – ₹15,500

Required functionality: While recording an advance or instalment, the employee should be able to select multiple BL or ST
bills and manually allocate the received amount against each bill, as illustrated above. The software should automatically
update the individual bill balances and the consolidated customer outstanding balance without duplicating payment entries.

21. SALARY, ARTISAN AND SUPPLIER PAYMENT MANAGEMENT
Existing Functionality
The software provides worker earnings, labour costing and vendor-related financial information.
Key Strengths
Worker and outside labour expenses can be connected to studio operations.
Required Enhancements
The software should support different payment cycles according to Tasmia's actual arrangements.
Payee Category            Payment Arrangement
Masters                   Weekly salary
Studio Employees          Monthly salary
Outside Artisans          Flexible work-based payments
Lining Supplier           Monthly purchase settlement
Other Service Providers According to agreed arrangements
Material Suppliers        Immediate or credit purchases

Weekly Master Salary Register
The system should maintain master name, weekly salary, salary period, previous outstanding amount, salary advances,
additional payments, applicable deductions, net payable, amount paid and remaining balance.
Payments should support cash, bank transfer and split payment methods.
Illustrative example:
 Particulars            Amount
 Weekly Salary          ₹6,000
 Advance Adjustment     −₹1,000
 Net Payable            ₹5,000
 Paid in Cash           ₹2,000
 Paid by Bank Transfer ₹3,000
 Outstanding            ₹0

Salary advances should be adjusted without being counted twice as actual payments.

Monthly Employee Salary Register
The software should maintain employee name, designation, monthly salary, salary period, advances, incentives, applicable
deductions, payment method, payment date and outstanding salary.
Salary information must remain confidential.
Flexible Artisan Payment Ledger
Outside artisans should not be restricted to fixed payment dates.
Each artisan should have an individual ledger containing assigned work, agreed charges, completed work, actual final
charges, advances, payments and outstanding amounts.
Multiple completed jobs should be payable together.
The service charges collected from customers and actual artisan costs must remain separate.

22. DAILY CASHBOOK AND FINANCIAL RECONCILIATION
Existing Functionality
The software provides billing, financial information, expenses and costing-related reports.
Key Strengths
Financial information can be connected to business operations.
Required Enhancements
Central Daily Cashbook
The cashbook should automatically record all actual financial receipts and payments.
 Receipts                         Payments
 Customer advances                Weekly master salaries
 Balance payments                 Monthly employee salaries
 Instalment payments              Artisan payments
 Previous outstanding payments Lining supplier payments
 Other business receipts          Material and accessory purchases
 Owner funds introduced           Outside service expenses
 Other authorised receipts        Porter and transportation expenses
                                  Refunds and general studio expenses

Every transaction should contain the date, category, description, amount, payment method, relevant customer or supplier,
transaction reference, responsible employee and important notes.
A manual transaction option should be available for general receipts and expenses.
Transactions recorded through other modules should automatically appear in the cashbook.
The system must distinguish actual payments from unpaid expenses and outstanding liabilities.
Internal cash-to-bank and bank-to-cash transfers should not be treated as additional income or expenses.

End-of-Day Reconciliation
The daily closing statement should provide:
Particulars                    Required Calculation

Opening Cash                   Previous closing balance

Cash Received                  Actual cash receipts

Cash Paid                      Actual cash payments

Expected Closing Cash          Opening cash plus receipts minus payments, including cash transfers

Actual Physical Cash           Amount counted by the employee

Difference                     Cash shortage or excess

UPI Transactions               Digital transaction reconciliation

Card Transactions              Card payment verification

Bank Transfers                 Bank transaction reconciliation

Cheque Transactions            Received, issued and pending clearance

Total Receipts and Payments Overall financial movement

The employee should enter the actual cash counted and reconcile other payment modes.
Once daily closing is confirmed, subsequent modifications should require appropriate authorisation and a documented
reason.

23. COMPREHENSIVE DOCUMENT PRINTING AND EXPORT
Existing Functionality
The existing software provides selected printing and PDF options, including measurement sheets, job cards, artisan design
sheets and delivery lists.
Key Strengths
Printable documents are particularly suitable for Tasmia's existing physical diary-based production process.
Required Enhancements
Every essential record should be printable, downloadable and retrievable, subject to user permissions.
Document Coverage
 Functional Area          Required Printable Documents

 Customer Management Customer profiles, order history and preferences

 Billing                  Original bills, revised bills and service bills

 Payments                 Advance receipts, payment acknowledgements and customer ledgers

 Measurements             Illustrated forms, Tasmia charts, previous and current measurements

 Designs                  Sketches, approved designs, photographs and specifications

Production            Garment files, master job cards and bundle labels

Planning              Delivery, blouse and suit planners

Master Records        Assigned, pending, completed and submitted work

Outside Work          Outward slips, inward records and artisan registers

Alterations           Trial records and correction instructions

Quality and Packing   Quality checklists and packing records

Delivery              Delivery acknowledgements and dispatch records

Materials             Stock, purchase and consumption registers

Lining                Metre-wise purchase book and monthly statements

Salaries              Weekly master and monthly employee salary records

Suppliers             Artisan and supplier ledgers

Accounts              Daily cashbook, expenses and closing statements

Printing Requirements
   •   Print and Print Preview.
   •   PDF download.
   •   Spreadsheet export where applicable.
   •   Individual record printing.
   •   Selected record printing.
   •   Filtered list printing.
   •   Selected date range printing.
   •   Blank and completed measurement forms.
Printouts should use professional layouts, readable text, clear images, correct page breaks and appropriate document
identification.
Historical documents should remain printable after order completion.
Internal labour costs, salaries and confidential financial information must not appear on customer-facing documents.

24. SYSTEM INTEGRATION AND AUTOMATION
Required Enhancement
All modules should be interconnected through common customer, order, garment, material and transaction records.
Information entered once should automatically update the relevant sections.
Example: Creating a Blouse Order
Information Entered                 Automatically Generated Record

Customer Details                    Customer profile and order history

Garment Details                     Individual garment file

Delivery Date                       Delivery planner

Garment Category and Delivery Date Blouse work allocation planner

Lining Requirement                  Pending lining record

Accessory Requirements              Material preparation checklist

Handwork Requirement                Pending outside work task

Dyeing Requirement                  Pending dyeing task

Measurements and Design             Master job card

Advance Payment                     Customer ledger and cashbook

Confirmed Bill                      Printable PDF and WhatsApp sending option

Employees should only update records when an actual operational activity occurs.
For example, creating an embroidery requirement should not automatically mark the garment as dispatched. Physical
handover must be confirmed by the employee.
Digital diaries and registers should be generated from interconnected information instead of requiring separate manual
entries.

25. DATA SECURITY AND BUSINESS CONTINUITY
Existing Functionality
The software demonstration displays a message indicating that data is saved on the device.
The actual storage architecture requires clarification.
Required Enhancements
Centralised Data Management
   •   Secure central database.
   •   Synchronisation across authorised devices.
   •   Individual user accounts.
   •   Controlled access permissions.
   •   Reliable simultaneous access.
Data Protection
   •   Automatic backups.
   •   Backup restoration facilities.
   •   Secure customer photographs and measurements.
   •   Confidential financial and salary records.
   •   Historical record retention.

   •   Employee activity history.
   •   Important modification history.
   •   Authorised data export.
Business information should not depend exclusively on a single computer or mobile phone.
Replacing, damaging or losing a device should not result in permanent loss of customer or financial records.
The developer should demonstrate successful data synchronisation and backup restoration before implementation.

26. DEVELOPMENT PRIORITIES AND ACCEPTANCE TESTING
The software should be reviewed module by module to identify features that are already functional, partially functional or
require development.
Implementation Priorities
 Priority Functional Requirements

 Critical   Central database, security, billing, customer records and historical search

 High       Dual measurements, design records, printing and WhatsApp bills

 High       Three planners, production, master allocation and outside work

 High       Materials, lining register, salaries and financial management

 High       Quality checking, alterations, delivery and daily closing

 Optional QR codes, advanced analytics and additional external integrations

Functional Acceptance Criteria
Before final implementation, the following working scenarios should be successfully demonstrated:
Test Scenario                       Expected Result
Blouse and suit order               Separate bills under one customer profile
Switching measurement modes         Existing values remain available
Searching previous customers        Historical measurements, bills and payments are retrievable
Adding garments after billing       Relevant records update correctly
Same-day urgent order               Immediate work allocation is supported
Outside bulk dispatch               Multiple garments are assigned together
Partial outside receiving           Remaining items stay pending
Master submission                   Digital receiving acknowledgement is recorded
Repeated alteration                 Complete correction history is retained
Delivery with outstanding balance Garment and payment statuses remain independent
Customer instalment                 Customer ledger and cashbook update
Weekly master salary                Cash and bank payments are correctly recorded
Monthly employee salary             Salary register and cashbook update
Flexible artisan payment            Remaining payable balance is maintained
Lining purchase                     Accurate metre-wise calculation

 Material issue                       Stock quantity updates correctly
 WhatsApp e-bill                      Correct PDF is sent and status is recorded
 Historical document printing         Complete and readable document is generated
 Daily financial closing              Physical cash reconciliation is accurate
 Multiple device access               Records remain synchronised
 Backup restoration                   Business information remains recoverable

The existing manual registers should only be discontinued after the system's accuracy, reliability and practical usability are
confirmed.

27. SUPPORTING DOCUMENTATION
The detailed measurement charts and additional software requirements prepared by Tasmia Designers are available in the
following Google Drive folder:
https://drive.google.com/drive/folders/1aDDAOL1y5d3j_L7Zhox32dpZ65daZfvc?usp=drive_link
The development team should refer to these documents while configuring garment categories, measurement templates and
technical specifications.
The existing software demonstration, handwritten bill samples and current studio workflow should also be considered
during implementation.

28. CONCLUSION
The existing software provides a strong foundation for customisation management, particularly in garment-wise
documentation, illustrated measurements, design references, production configuration, task management and delivery
tracking.
The proposed enhancements are intended to improve its practical usability and align the software with Tasmia Designers'
actual operational and financial requirements.
The final system should deliver:
   •   Efficient daily operations.
   •   Integrated customer and garment management.
   •   Accurate production accountability.
   •   Reliable financial records.
   •   Professional customer communication.
   •   Comprehensive document accessibility.
   •   Secure and sustainable data management.
The development focus should be on functional efficiency rather than unnecessary complexity.

Core System Principle
Enter information once.
Access it wherever required.
Retrieve it whenever necessary.
Print it whenever needed.
Update it only when an actual change occurs.
The software should reduce administrative workload while maintaining complete operational control.
```
