import { Component, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const LANDING_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'excel-import',
    question: 'Can we import our existing Excel booking and client sheets?',
    answer:
      'Yes. Both Booking Management and Client Management include Excel import/export and a downloadable template, so you can bring your existing season over in minutes.',
  },
  {
    id: 'email-otp',
    question: 'How do freelancers and studio staff sign in—do they need passwords?',
    answer:
      'No passwords are required. Every role—Admin, HR Manager, Photographer, Cinematographer, Videographer, Drone Operator, Photo Editor, and Video Editor—uses passwordless email OTP sign-in.',
  },
  {
    id: 'multi-day',
    question: 'Can we configure day-wise crews for Mehendi, Sangeet, and Wedding?',
    answer:
      'Yes. Reusable Packages let you define duration in days, dynamic crew roles per event day, deliverables, post-production plans, and percentage-based payment schedules.',
  },
  {
    id: 'marketplace',
    question: 'What if our in-house crew is booked out on peak wedding dates?',
    answer:
      'You can open the built-in Marketplace to browse vetted professionals by service, individual or team, and city, or post work requests directly to fill open stage roles.',
  },
  {
    id: 'storage-archive',
    question: 'How does Storage & Delivery handle Raw footage and Deep Archive?',
    answer:
      'Track studio storage allocation, upload Raw or Edited Photo and Video files directly to a booking, and archive or restore completed weddings via Deep Archive anytime.',
  },
];

@Component({
  selector: 'app-faq',
  imports: [RevealOnScrollDirective],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
})
export class Faq {
  openItemId = signal<string | null>('excel-import');
  readonly items: readonly FaqItem[] = LANDING_FAQ_ITEMS;

  toggleItem(id: string): void {
    this.openItemId.update((current) => (current === id ? null : id));
  }
}
