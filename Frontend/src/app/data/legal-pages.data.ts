export type PolicyKey = 'terms' | 'privacy' | 'refund';

export interface PolicySection {
  readonly id: string;
  readonly number: string;
  readonly heading: string;
  readonly body: string;
  readonly points?: readonly string[];
}

export interface PolicyDocument {
  readonly key: PolicyKey;
  readonly eyebrow: string;
  readonly title: string;
  readonly summary: string;
  readonly lastUpdated: string;
  readonly sections: readonly PolicySection[];
}

export const LEGAL_DOCUMENTS: Record<PolicyKey, PolicyDocument> = {
  terms: {
    key: 'terms',
    eyebrow: 'LEGAL · TERMS OF SERVICE',
    title: 'Terms of Service',
    summary:
      'These terms govern your studio’s access to and use of WedFlow CRM, operated by MAHAKARSHAN TECHNOLOGIES.',
    lastUpdated: 'December 2025',
    sections: [
      {
        id: 'acceptance',
        number: '01',
        heading: 'Scope & Account Access',
        body: 'WedFlow CRM provides cloud-based workflow, booking, crew assignment, package, and storage tracking tools for wedding photography and cinematography studios.',
        points: [
          'Studio workspaces use role-based permissions across Admin, HR Manager, Photographer, Cinematographer, Videographer, Drone Operator, Photo Editor, and Video Editor accounts.',
          'Access is authenticated via passwordless email OTP. You are responsible for keeping authorized team emails accurate and removing inactive crew members.',
        ],
      },
      {
        id: 'ownership',
        number: '02',
        heading: 'Studio Data Ownership',
        body: 'Your studio retains full ownership of all bookings, client databases, reusable package structures, Excel exports, and uploaded Raw or Edited media.',
        points: [
          'You may export your bookings and client lists in Excel format at any time.',
          'MAHAKARSHAN TECHNOLOGIES processes studio data strictly to operate the platform and deliver automated client or crew notifications you configure.',
        ],
      },
      {
        id: 'acceptable-use',
        number: '03',
        heading: 'Acceptable Use & Marketplace Conduct',
        body: 'Users must use Marketplace work requests, automated emails, and storage allocations only for legitimate studio operations.',
        points: [
          'Automated client reminders and pre-event crew details emails must only be sent to couples and crew engaged with your studio.',
          'Do not upload unlawful content or attempt to probe or bypass workspace access boundaries.',
        ],
      },
      {
        id: 'liability',
        number: '04',
        heading: 'Service Continuity & Contact',
        body: 'We strive for uninterrupted seasonal uptime and maintain routine backups. For questions regarding these terms, contact MAHAKARSHAN TECHNOLOGIES at hello@wedflowcrm.com or +91 7980510164.',
      },
    ],
  },
  privacy: {
    key: 'privacy',
    eyebrow: 'LEGAL · PRIVACY POLICY',
    title: 'Privacy Policy',
    summary:
      'How WedFlow CRM and MAHAKARSHAN TECHNOLOGIES collect, protect, and store your studio, crew, and wedding client information.',
    lastUpdated: 'December 2025',
    sections: [
      {
        id: 'data-collected',
        number: '01',
        heading: 'Information We Collect',
        body: 'We collect only the operational data required to run your studio workspace and authenticate your team.',
        points: [
          'Account & OTP data: studio name, member roles, work email addresses, and one-time passcode verification timestamps.',
          'Operational records: client contact fields (name, phone, email, address), booking amounts, event schedules, crew assignments, and Raw/Edited storage metadata.',
        ],
      },
      {
        id: 'how-used',
        number: '02',
        heading: 'How Studio & Client Data Is Used',
        body: 'Your records are used exclusively to power bookings, crew assignment queues, automated client reminders, pre-event crew detail emails, and archive restoration.',
        points: [
          'We never sell, rent, or share your couple database, pricing packages, or freelance roster with third-party advertisers or competing studios.',
          'Email delivery logs are retained solely so studio admins can confirm reminders and crew call-sheets were sent.',
        ],
      },
      {
        id: 'storage-security',
        number: '03',
        heading: 'Media Storage & Security Controls',
        body: 'Raw and Edited photo/video uploads and Deep Archive files are isolated per studio workspace with encrypted transport and role-scoped visibility.',
      },
      {
        id: 'rights',
        number: '04',
        heading: 'Export, Correction & Deletion Requests',
        body: 'Studio owners may export bookings and client records anytime or request full workspace deletion by emailing hello@wedflowcrm.com.',
      },
    ],
  },
  refund: {
    key: 'refund',
    eyebrow: 'LEGAL · BILLING POLICY',
    title: 'Refund & Cancellation Policy',
    summary:
      'Clear, straightforward guidelines for cancelling a subscription, switching plans, or requesting a refund on WedFlow CRM.',
    lastUpdated: 'December 2025',
    sections: [
      {
        id: 'cancellation',
        number: '01',
        heading: 'Subscription Cancellation',
        body: 'You may cancel your Essential, Studio Pro, or Enterprise subscription at any time before your next billing renewal date.',
        points: [
          'When you cancel, your workspace stays active until the end of your current paid monthly or annual billing period with no further charges.',
          'Before closing your account, you can export all bookings and client records to Excel and download your stored media.',
        ],
      },
      {
        id: 'refunds',
        number: '02',
        heading: 'Eligibility for Refunds',
        body: 'Because WedFlow CRM offers a guided demo and trial onboarding before paid commitment, standard renewals are non-refundable except in clear cases below:',
        points: [
          'Duplicate or accidental double charges are refunded 100% upon verification.',
          'First-time annual subscriptions cancelled within 7 days of initial payment are eligible for a full refund.',
          'Technical billing errors reported within 14 days of invoice date are reviewed and credited promptly.',
        ],
      },
      {
        id: 'plan-changes',
        number: '03',
        heading: 'Upgrades, Downgrades & Currency',
        body: 'Studios billed in INR or USD can upgrade or downgrade between Essential, Studio Pro, and Enterprise plans for the upcoming billing cycle without losing booking history.',
      },
      {
        id: 'support',
        number: '04',
        heading: 'How to Request a Cancellation or Refund',
        body: 'Write to hello@wedflowcrm.com with your studio name and registered email, or call +91 7980510164. Approved refunds are processed back to the original payment method within 5–7 business days.',
      },
    ],
  },
};
