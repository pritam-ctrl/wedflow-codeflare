import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface StudioTestimonial {
  readonly id: string;
  readonly initials: string;
  readonly quote: string;
  readonly author: string;
  readonly role: string;
  readonly studio: string;
}

@Component({
  selector: 'app-testimonials',
  imports: [RevealOnScrollDirective],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.scss',
})
export class Testimonials {
  readonly testimonials: readonly StudioTestimonial[] = [
    {
      id: 'atelier-lumiere',
      initials: 'MD',
      quote:
        'We used to coordinate 12-person destination crews across four WhatsApp groups. WedFlow CRM turned our pre-wedding prep into a calm, repeatable checklist.',
      author: 'Meera Deshmukh',
      role: 'Founder',
      studio: 'Atelier Lumière · Udaipur',
    },
    {
      id: 'frame-fable',
      initials: 'RM',
      quote:
        'Having day-wise crew readiness and percentage payment milestones in one ledger saved our coordinators ten hours every week during peak November.',
      author: 'Rohan Malhotra',
      role: 'Director',
      studio: 'Frame & Fable Films · Delhi',
    },
    {
      id: 'ivory-grain',
      initials: 'KN',
      quote:
        'The Storage & Delivery tracker finally ended our guesswork on which drives held raw Sangeet footage versus final graded wedding films.',
      author: 'Kavya Nair',
      role: 'Producer',
      studio: 'Ivory & Grain · Bengaluru',
    },
  ];
}
