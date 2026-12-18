export interface WorkflowDetailBlock {
  readonly heading: string;
  readonly body: string;
  readonly bullets: readonly string[];
}

export interface StudioWorkflowCard {
  readonly slug: string;
  readonly code: string;
  readonly category: string;
  readonly icon: 'bookings' | 'packages' | 'crew' | 'storage';
  readonly title: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly metricLabel: string;
  readonly metricValue: string;
  readonly overview: string;
  readonly detailBlocks: readonly WorkflowDetailBlock[];
}

export const STUDIO_WORKFLOW_CARDS: readonly StudioWorkflowCard[] = [
  {
    slug: 'bookings-clients',
    code: '01',
    category: 'BOOKINGS & CLIENTS',
    icon: 'bookings',
    title: 'Booking Management & Client Database',
    description:
      'Create and track every wedding by Booking ID, client, event date, venue, package, amount, and paid balance across color-coded stages—backed by a searchable client ledger.',
    highlights: [
      'Color-coded workflow stages (Confirmed, Advance, Full Paid)',
      'Search & filter by Booking ID, name, phone, venue, date range & stage',
      'Detailed booking view via Manage + Excel import/export & templates',
    ],
    metricLabel: 'LEDGER COVERAGE',
    metricValue: 'Inquiry → Delivery',
    overview:
      'Every couple inquiry, confirmed wedding, and balance payment lives inside one structured ledger—replacing scattered Excel sheets and manual WhatsApp searches.',
    detailBlocks: [
      {
        heading: 'Booking Management & Stage Tracking',
        body: 'Create bookings in seconds with Booking ID, client record, multi-day event dates, venue, selected package, total amount, and paid amount.',
        bullets: [
          'Color-coded workflow stages such as Booking Confirmed, Advance Received, and Full Payment Received',
          'Instant search and filter by booking ID, couple name, phone, venue, event date range, event type, and stage',
          'Dedicated booking detail workspace via Manage plus Excel import/export and downloadable templates',
        ],
      },
      {
        heading: 'Centralized Client Database',
        body: 'Keep every couple and family contact organized alongside past bookings and communication history.',
        bullets: [
          'Structured customer database storing customer ID, phone, email, and address',
          'Fast lookup by name, phone, email, or customer ID with date-range filters',
          'One-click Excel import and export for studio accounting and seasonal backups',
        ],
      },
    ],
  },
  {
    slug: 'packages-automation',
    code: '02',
    category: 'PACKAGES & AUTOMATION',
    icon: 'packages',
    title: 'Reusable Packages & Automated Emails',
    description:
      'Save reusable wedding packages with duration, day-wise crew roles, deliverables, post-production plans, percentage payment schedules, and an availability toggle.',
    highlights: [
      'Dynamic crew requirements per event day & editor post-production plan',
      'Percentage-based payment schedules with due conditions',
      'Automated client reminders & pre-event "crew details mail"',
    ],
    metricLabel: 'FOLLOW-UPS',
    metricValue: 'Zero Manual Chasing',
    overview:
      'Standardize how your studio prices multi-day weddings, plans editing deliverables, collects installment payments, and keeps both couples and crew informed automatically.',
    detailBlocks: [
      {
        heading: 'Reusable Wedding Packages',
        body: 'Build modular packages once with price, duration in days, description, and an instant active/inactive availability toggle.',
        bullets: [
          'Dynamic crew requirements per event day (e.g., Mehendi, Sangeet, Wedding, Reception)',
          'Defined deliverables list paired with an editor and post-production plan',
          'Percentage-based payment schedules tied to clear due conditions',
        ],
      },
      {
        heading: 'Automated Client & Crew Emails',
        body: 'Never forget a pre-event call sheet or payment reminder during peak wedding weekends.',
        bullets: [
          'Scheduled customer event reminders aligned to your package timeline',
          'Automated "crew details mail before event" sent directly to clients and assigned shooters',
          'Consistent studio-branded notifications without manual copy-pasting',
        ],
      },
    ],
  },
  {
    slug: 'crew-marketplace',
    code: '03',
    category: 'CREW & MARKETPLACE',
    icon: 'crew',
    title: 'Crew Assignment Board & Freelance Marketplace',
    description:
      'Stay ahead of multi-day weddings with pending role queues, % filled bars, and overdue or days-left badges—or browse vetted freelance crew when dates overlap.',
    highlights: [
      'Per-event, per-stage role assignment (e.g. Mehendi → Drone Operator)',
      'Progress tracking per booking with % filled & days-left badges',
      'Browse Marketplace by service, individual/team, city & work requests',
    ],
    metricLabel: 'CREW FILL RATE',
    metricValue: 'Per-Stage Tracking',
    overview:
      'Give studio coordinators and HR managers live visibility into every open role across every ceremony—and fill sudden gaps through the Freelance Marketplace.',
    detailBlocks: [
      {
        heading: 'Crew Assignment Board',
        body: 'Track shoot readiness per booking with an assignment queue that highlights missing crew before wedding week arrives.',
        bullets: [
          'Pending roles count, % filled indicator, and overdue or days-left badges',
          'Granular per-event, per-stage assignments (such as Mehendi → Drone Operator)',
          'Live progress tracking across every upcoming booking on the studio calendar',
        ],
      },
      {
        heading: 'Freelance Marketplace & Work Requests',
        body: 'When your in-house team is booked out on overlapping dates, source reliable specialists in minutes.',
        bullets: [
          'Browse professionals filtered by service, individual or team, and city',
          'Work requests table to publish open shoots and find freelance crew fast',
          'Seamless coordination alongside your permanent studio roster',
        ],
      },
    ],
  },
  {
    slug: 'roles-storage',
    code: '04',
    category: 'ROLES, OTP & STORAGE',
    icon: 'storage',
    title: 'Team Roles, Passwordless OTP & Storage Delivery',
    description:
      'Organize Admin, HR Manager, shooters, and editors with passwordless email OTP login, while tracking studio storage allocation and Raw/Edited uploads per booking.',
    highlights: [
      '8 studio roles grouped cleanly with active headcount visibility',
      'Passwordless login via email OTP for studio staff & freelancers',
      'Raw/Edited Photo & Video uploads, Deep Archive restore & downloads',
    ],
    metricLabel: 'MEDIA SAFETY',
    metricValue: 'Raw → Deep Archive',
    overview:
      'Keep studio permissions clear for every photographer, cinematographer, and editor while safeguarding every terabyte of Raw and Edited wedding footage.',
    detailBlocks: [
      {
        heading: 'User & Role Management with Email OTP',
        body: 'Every team member sees only what pertains to their role—without passwords to forget or share.',
        bullets: [
          'Dedicated roles: Admin, HR Manager, Photographer, Cinematographer, Videographer, Drone Operator, Photo Editor, and Video Editor',
          'Passwordless login via email OTP for fast, secure access on desktop or mobile',
          'Role-grouped user list displaying live active counts across your studio',
        ],
      },
      {
        heading: 'Storage & Delivery Tracking',
        body: 'Track every Raw capture and final Edited master against each booking so no drive or gallery link is ever misplaced.',
        bullets: [
          'Real-time studio storage usage and allocation tracking',
          'Upload files directly to a booking tagged as Raw or Edited, Photo or Video',
          'Archive to Deep Archive, restore on demand, and download safely',
        ],
      },
    ],
  },
];
