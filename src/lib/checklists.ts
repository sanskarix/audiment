export interface ChecklistTemplateItem {
  zone: string;
  check: string;
  severity: 'Critical' | 'Medium' | 'Low';
  photoRequired: boolean;
}

export interface ChecklistTemplateSpec {
  slug: string;
  keyword: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  heroH1: string;
  heroSubheadline: string;
  cadence: string;
  solutionHref: string;
  solutionLabel: string;
  items: ChecklistTemplateItem[];
  faqs: { question: string; answer: string }[];
}

export const CHECKLIST_TEMPLATES: ChecklistTemplateSpec[] = [
  {
    slug: 'housekeeping-checklist-template',
    keyword: 'housekeeping checklist template',
    metaTitle: 'Housekeeping Checklist Template – Interactive & Browser-Run',
    metaDescription: 'Use this free housekeeping checklist template across hotels and serviced properties. Enforce live photo room checks and instant maintenance CAPAs.',
    category: 'Hospitality & Rooms',
    heroH1: 'Housekeeping Checklist Template – Room & Turnover Standards',
    heroSubheadline: 'Housekeeping checklist template workflows built for hotels, resorts, and serviced properties standardize every room inspection – ready to preview below or run live in any smartphone browser with photo proof.',
    cadence: 'Daily Room Turnover',
    solutionHref: '/housekeeping-software',
    solutionLabel: 'Housekeeping Software',
    items: [
      { zone: 'Bathroom Sanitation', check: 'Are shower glass, chrome taps, vanity mirrors, and grout spotless, dry, and free of stray hairs?', severity: 'Critical', photoRequired: true },
      { zone: 'Linen & Bed Presentation', check: 'Are sheets crisp, stain-free, tightly tucked, and pillows styled cleanly to brand specs?', severity: 'Medium', photoRequired: true },
      { zone: 'High-Touch Disinfection', check: 'Have TV remotes, light switches, door handles, and AC thermostats been sanitized with approved disinfectant?', severity: 'Critical', photoRequired: false },
      { zone: 'Amenities & Glassware', check: 'Are coffee supplies, glassware, bottled water, towels, and toiletries restocked cleanly and aligned?', severity: 'Low', photoRequired: false },
      { zone: 'Fixtures & HVAC', check: 'Are AC vents quiet, room lights functional, curtains sliding smoothly, and plumbing free of leaks?', severity: 'Critical', photoRequired: true },
      { zone: 'Odor & Air Quality', check: 'Is room air fresh, HVAC filter clean, and balcony door lock secure prior to release?', severity: 'Medium', photoRequired: false },
    ],
    faqs: [
      {
        question: 'Can supervisors run this template on personal smartphones?',
        answer: 'Yes. Inside Audiment, supervisors open a browser link over property Wi-Fi or mobile data with zero native app download.',
      },
      {
        question: 'What happens if a maintenance issue is spotted during room checks?',
        answer: 'Failed critical checks automatically spawn a 48-hour SLA repair ticket requiring live photo verification before closure.',
      },
      {
        question: 'Can we block staff from reusing yesterday’s room photos?',
        answer: 'Yes. Primary inspection captures require live camera shots inside the mobile browser rather than saved gallery uploads.',
      },
    ],
  },
  {
    slug: 'cleaning-schedule-template',
    keyword: 'cleaning schedule template',
    metaTitle: 'Cleaning Schedule Template – Multi-Site Custodial Proof',
    metaDescription: 'Standardize daily, weekly, and deep-clean routines with this interactive cleaning schedule template and optional live photo verification.',
    category: 'Facilities & Janitorial',
    heroH1: 'Cleaning Schedule Template – Daily & Shift Sanitation Proof',
    heroSubheadline: 'Cleaning schedule template systems keep commercial kitchens, offices, gyms, and retail stores spotless across every shift – try the interactive checks below or deploy live in any mobile browser.',
    cadence: 'Per Shift / Weekly Deep Clean',
    solutionHref: '/facility-audit-software',
    solutionLabel: 'Facility Audit Software',
    items: [
      { zone: 'Customer Touchpoints', check: 'Are entrance glass doors, push bars, and lobby seating wiped free of fingerprints and debris?', severity: 'Medium', photoRequired: true },
      { zone: 'Restroom Hourly Cycle', check: 'Are toilets, sinks, soap dispensers, hand dryers, and floors clean, stocked, and completely dry?', severity: 'Critical', photoRequired: true },
      { zone: 'Food & Break Areas', check: 'Are counters sanitized, coffee stations wiped, microwave interiors cleaned, and trash bags changed before 75% capacity?', severity: 'Medium', photoRequired: false },
      { zone: 'Chemical Dilution & Storage', check: 'Are spray bottles clearly labeled with active sanitizer PPM verified by test strip?', severity: 'Critical', photoRequired: true },
      { zone: 'Floor Care & Egress', check: 'Are wet-floor cones placed when mopping and emergency corridors kept clear of mop buckets?', severity: 'Critical', photoRequired: false },
      { zone: 'Weekly Deep Clean', check: 'Have high vents, baseboards, behind-appliance gaps, and floor drains been scrubbed per weekly cadence?', severity: 'Medium', photoRequired: true },
    ],
    faqs: [
      {
        question: 'How do multi-site teams stop custodians from backdating paper cleaning logs?',
        answer: 'Running this template inside Audiment requires live camera proof on critical zones paired with server timestamps and browser GPS checks at submission.',
      },
      {
        question: 'Do cleaners need a native app installed?',
        answer: 'No. Any phone browser over building Wi-Fi or mobile data runs the checklist cleanly with zero App Store login barriers.',
      },
      {
        question: 'Can missed cleanings trigger automated reminders?',
        answer: 'Yes. Unfinished scheduled checks appear as overdue centrally while failed sanitation items create timed remediation tasks.',
      },
    ],
  },
  {
    slug: 'ecosure-audit-checklist',
    keyword: 'ecosure audit checklist',
    metaTitle: 'Ecosure Audit Checklist – Pre-Visit Restaurant Prep',
    metaDescription: 'Prepare kitchens and foodservice chains with this interactive Ecosure audit checklist covering critical temperatures, sanitation, and pest prep.',
    category: 'Restaurant & QSR Prep',
    heroH1: 'Ecosure Audit Checklist – Self-Inspect Before Third-Party Visits',
    heroSubheadline: 'Ecosure audit checklist internal pre-audits let multi-unit restaurants verify critical food temperatures, sanitizer concentration, and handwashing compliance live in any browser before external inspectors walk in.',
    cadence: 'Weekly Internal Pre-Audit',
    solutionHref: '/solutions/restaurant-audit-software',
    solutionLabel: 'Restaurant Audit Software',
    items: [
      { zone: 'Handwashing Stations', check: 'Is warm running water, soap, disposable towels, and clear unobstructed sink access present across all prep zones?', severity: 'Critical', photoRequired: true },
      { zone: 'Cold-Holding Safety', check: 'Are walk-in chillers and prep rails holding ≤ 41°F (5°C) with calibrated probe thermometer verification?', severity: 'Critical', photoRequired: true },
      { zone: 'Hot-Holding Safety', check: 'Are hot steam tables and holding drawers maintaining ≥ 135°F (57°C) with documented stir/check times?', severity: 'Critical', photoRequired: true },
      { zone: 'Chemical Sanitizer PPM', check: 'Do three-compartment sinks and wiping cloths test at approved quat/chlorine PPM concentration?', severity: 'Critical', photoRequired: true },
      { zone: 'Date Marking & Allergens', check: 'Are all TCS prep containers labeled cleanly with prep/discard dates and raw proteins stored below ready-to-eat items?', severity: 'Critical', photoRequired: false },
      { zone: 'Illness & Pest Controls', check: 'Are employee illness logs current, air curtains running, and back doors tightly sealed without daylight gaps?', severity: 'Medium', photoRequired: false },
    ],
    faqs: [
      {
        question: 'Is Audiment affiliated with Ecosure or Ecolab?',
        answer: 'No. This checklist is an independent internal pre-audit readiness blueprint designed so restaurant managers can verify common food-safety controls routinely.',
      },
      {
        question: 'How does live photo proof protect pre-audit scores?',
        answer: 'Requiring live camera captures of cooler thermometers and sanitizer test strips ensures shift leads test physical hardware instead of guessing numbers.',
      },
      {
        question: 'Can head office see stores failing internal pre-audits repeatedly?',
        answer: 'Yes. Audiment flags three consecutive low-score audits automatically and assigns 48-hour CAPAs whenever critical temperatures fail.',
      },
    ],
  },
  {
    slug: 'steritech-inspection-checklist',
    keyword: 'steritech inspection checklist',
    metaTitle: 'Steritech Inspection Checklist – QSR & Retail Pre-Audit',
    metaDescription: 'Run internal pre-inspections with this interactive Steritech inspection checklist covering temperature safety, cleanliness, and brand standards.',
    category: 'Restaurant & QSR Prep',
    heroH1: 'Steritech Inspection Checklist – Brand & Food Safety Self-Checks',
    heroSubheadline: 'Steritech inspection checklist preparation runs smoother when multi-unit food and retail brands test sanitation, holding temperatures, allergen defense, and guest areas live in any browser.',
    cadence: 'Weekly / Pre-Visit Readiness',
    solutionHref: '/solutions/qsr-audit-software',
    solutionLabel: 'QSR Audit Software',
    items: [
      { zone: 'Probe Calibration & Temps', check: 'Are digital thermometers sanitized and ice-point verified within ±2°F (±1°C) before line checks?', severity: 'Critical', photoRequired: true },
      { zone: 'TCS Food Holding', check: 'Are all cold lines ≤ 41°F (5°C) and cooked items held ≥ 135°F (57°C) with lids shut cleanly?', severity: 'Critical', photoRequired: true },
      { zone: 'Dishwashing & Sanitization', check: 'Does commercial dishwasher final rinse reach required sanitizing temp/PPM with chemical bottles correctly stored?', severity: 'Critical', photoRequired: true },
      { zone: 'Cross-Contamination & FIFO', check: 'Are cutting boards color-coded, ice scoops stored outside ice bins, and dry goods raised 6+ inches off floor?', severity: 'Critical', photoRequired: false },
      { zone: 'Restrooms & Dining Brand', check: 'Are guest restrooms stocked, floor tiles slip-free, and digital menu boards displaying current promos?', severity: 'Medium', photoRequired: false },
    ],
    faqs: [
      {
        question: 'Is this an official Steritech document?',
        answer: 'No. Audiment provides this customizable readiness checklist independently so chains can spot operational gaps between third-party assessments.',
      },
      {
        question: 'How do regional leaders enforce fixes after an internal check fails?',
        answer: 'Critical items spawn owned 48-hour resolution tickets inside Audiment that remain open until live repair photos are submitted.',
      },
      {
        question: 'Can we run this across hundreds of outlets without buying tablets?',
        answer: 'Yes. Shift supervisors open Audiment straight inside existing phone browsers over active store Wi-Fi.',
      },
    ],
  },
  {
    slug: 'store-opening-checklist',
    keyword: 'store opening checklist',
    metaTitle: 'Store Opening Checklist – Retail Readiness & Photo Proof',
    metaDescription: 'Keep every retail branch consistent at doors-open with this interactive store opening checklist and browser-based camera verification.',
    category: 'Retail & C-Stores',
    heroH1: 'Store Opening Checklist – Every Branch Ready Before Doors Unlock',
    heroSubheadline: 'Store opening checklist routines inside Audiment replace pencil-whipped paper sheets across retail chains – confirming lighting, cash wraps, promo displays, and clean walkways live in any phone browser.',
    cadence: 'Daily Before Store Opens',
    solutionHref: '/retail-task-management-software',
    solutionLabel: 'Retail Task Management Software',
    items: [
      { zone: 'Exterior & Entrance', check: 'Are storefront signage lights working, entrance glass streak-free, and sidewalk/mat entryways tidy?', severity: 'Medium', photoRequired: true },
      { zone: 'Promos & Visual Displays', check: 'Do front tables and end-caps display current promo posters, clean stock facings, and accurate price tags?', severity: 'Critical', photoRequired: true },
      { zone: 'POS & Cash Wrap', check: 'Are tills balanced, receipt paper stocked, counters clear of personal bags, and payment terminals online?', severity: 'Medium', photoRequired: false },
      { zone: 'Fitting Rooms & Floor Safety', check: 'Are fitting rooms clear of items, mirrors wiped, walkways unobstructed, and emergency exits unlocked?', severity: 'Critical', photoRequired: true },
      { zone: 'Staff Readiness', check: 'Are associates briefed on daily targets and dressed cleanly to brand uniform guidelines?', severity: 'Low', photoRequired: false },
    ],
    faqs: [
      {
        question: 'How do district managers know stores actually opened on time?',
        answer: 'Audiment’s Audit Lock Guard locks daily schedules to active opening hours while server timestamps and GPS confirm submission from inside the store.',
      },
      {
        question: 'Can associates complete opening checks without app downloads?',
        answer: 'Yes. Staff open a direct browser link over store Wi-Fi and snap live photos straight from their phone camera.',
      },
      {
        question: 'What happens if promotional signage is missing at 9 AM?',
        answer: 'The failed check auto-creates a timed fix ticket for the store lead and surfaces on regional exception dashboards.',
      },
    ],
  },
  {
    slug: 'root-cause-analysis-template',
    keyword: 'root cause analysis template',
    metaTitle: 'Root Cause Analysis Template – Closed-Loop CAPA Guide',
    metaDescription: 'Stop repeat audit failures using this interactive root cause analysis template paired with automated 48-hour CAPAs and photo-verified fixes.',
    category: 'Quality & CAPA',
    heroH1: 'Root Cause Analysis Template – Prevent Repeat Audit Failures',
    heroSubheadline: 'Root cause analysis template workflows inside Audiment link physical defect photos directly to corrective actions, owner accountability, and 3-audit repeat trend tracking – running seamlessly in any browser.',
    cadence: 'Triggered Per Critical Defect',
    solutionHref: '/corrective-action-software',
    solutionLabel: 'Corrective Action Software',
    items: [
      { zone: '1. Defect & Visual Evidence', check: 'Has the exact failed standard been documented with a live timestamped on-site photo and location node ID?', severity: 'Critical', photoRequired: true },
      { zone: '2. Immediate Containment', check: 'Were unsafe stock, equipment, or blocked aisles isolated immediately so risk stops before deeper analysis?', severity: 'Critical', photoRequired: true },
      { zone: '3. Systemic Why Analysis', check: 'Did leadership identify whether failure stemmed from missing training, broken hardware, unclear SOPs, or staffing gaps?', severity: 'Medium', photoRequired: false },
      { zone: '4. Assigned Corrective Action', check: 'Is one named store manager or vendor assigned an enforceable 48-hour SLA deadline to resolve the defect?', severity: 'Critical', photoRequired: false },
      { zone: '5. Live Closure Proof & 3-Audit Check', check: 'Was a fresh post-repair photo verified before closure and flagged to watch across the next three inspections?', severity: 'Critical', photoRequired: true },
    ],
    faqs: [
      {
        question: 'How does Audiment catch recurring issues across branches?',
        answer: 'When a site drops below threshold across three consecutive audits, Audiment surfaces automated drift trend alerts centrally to leadership.',
      },
      {
        question: 'Can corrective tickets close without evidence?',
        answer: 'Critical remediation tickets require explanatory resolution notes and photographic proof before head office closes the item.',
      },
      {
        question: 'Does this replace enterprise QMS document control modules?',
        answer: 'Audiment is a lightweight browser-run audit and CAPA execution platform built specifically for frontline speed rather than bloated QMS ERP suites.',
      },
    ],
  },
];

export function getChecklistBySlug(slug: string): ChecklistTemplateSpec | undefined {
  return CHECKLIST_TEMPLATES.find((c) => c.slug === slug);
}
