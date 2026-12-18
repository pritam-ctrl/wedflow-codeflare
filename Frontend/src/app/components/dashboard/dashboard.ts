import { Component, computed, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export type PreviewTab = 'crew' | 'bookings' | 'storage';
export type EventStageKey = 'mehendi' | 'sangeet' | 'wedding';
export type BookingFilterKey = 'all' | 'confirmed' | 'advance' | 'full';

interface CrewRoleRow {
  readonly role: string;
  readonly assignee: string;
  readonly status: 'confirmed' | 'open';
  readonly note?: string;
}

interface EventStageData {
  readonly key: EventStageKey;
  readonly label: string;
  readonly dateTime: string;
  readonly venue: string;
  readonly filledLabel: string;
  readonly badgeText: string;
  readonly roles: readonly CrewRoleRow[];
}

interface BookingRow {
  readonly id: string;
  readonly couple: string;
  readonly eventDate: string;
  readonly venue: string;
  readonly packageName: string;
  readonly paid: string;
  readonly total: string;
  readonly stageKey: Exclude<BookingFilterKey, 'all'>;
  readonly stageLabel: string;
}

interface StorageRow {
  readonly bookingId: string;
  readonly couple: string;
  readonly type: string;
  readonly size: string;
  readonly state: 'Active' | 'Deep Archive';
}

@Component({
  selector: 'app-dashboard',
  imports: [RevealOnScrollDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  activeTab = signal<PreviewTab>('crew');
  activeStage = signal<EventStageKey>('mehendi');
  activeBookingFilter = signal<BookingFilterKey>('all');

  readonly eventStages: readonly EventStageData[] = [
    {
      key: 'mehendi',
      label: 'Mehendi',
      dateTime: 'Nov 14, 2025 · Call Time 11:00 AM',
      venue: 'Taj Lake Palace, Udaipur',
      filledLabel: '75% FILLED',
      badgeText: '4 DAYS LEFT',
      roles: [
        { role: 'Drone Operator', assignee: 'Kabir Sharma', status: 'confirmed' },
        { role: 'Lead Photographer', assignee: 'Ananya Rao', status: 'confirmed' },
        { role: 'Cinematographer', assignee: 'Devansh Patel', status: 'confirmed' },
        {
          role: 'Photo / Video Editor',
          assignee: 'Unassigned',
          status: 'open',
          note: 'Same-day edit required',
        },
      ],
    },
    {
      key: 'sangeet',
      label: 'Sangeet',
      dateTime: 'Nov 15, 2025 · Call Time 05:30 PM',
      venue: 'Jagmandir Island Palace, Udaipur',
      filledLabel: '100% FILLED',
      badgeText: 'ON SCHEDULE',
      roles: [
        { role: 'Lead Photographer', assignee: 'Ananya Rao', status: 'confirmed' },
        { role: 'Candid Photographer', assignee: 'Rohan Verma', status: 'confirmed' },
        { role: 'Cinematographer', assignee: 'Devansh Patel', status: 'confirmed' },
        { role: 'Videographer', assignee: 'Siddharth Nair', status: 'confirmed' },
      ],
    },
    {
      key: 'wedding',
      label: 'Wedding',
      dateTime: 'Nov 16, 2025 · Call Time 03:00 PM',
      venue: 'City Palace Courtyard, Udaipur',
      filledLabel: '67% FILLED',
      badgeText: '1 ROLE OPEN',
      roles: [
        { role: 'Lead Photographer', assignee: 'Ananya Rao', status: 'confirmed' },
        { role: 'Drone Operator', assignee: 'Kabir Sharma', status: 'confirmed' },
        {
          role: 'Video Editor',
          assignee: 'Unassigned',
          status: 'open',
          note: 'Post-production queue',
        },
      ],
    },
  ];

  readonly bookings: readonly BookingRow[] = [
    {
      id: 'WF-2025-091',
      couple: 'Rhea & Vikram',
      eventDate: 'Nov 14–16, 2025',
      venue: 'Udaipur · 3-Day Signature',
      packageName: 'Signature Cinema + Photo',
      paid: '₹3,20,000',
      total: '₹6,40,000',
      stageKey: 'advance',
      stageLabel: 'Advance Received',
    },
    {
      id: 'WF-2025-084',
      couple: 'Aarav & Meera',
      eventDate: 'Nov 22–24, 2025',
      venue: 'Jaipur · Destination Royal',
      packageName: 'Full Studio Crew (10)',
      paid: '₹6,00,000',
      total: '₹6,00,000',
      stageKey: 'full',
      stageLabel: 'Full Payment Received',
    },
    {
      id: 'WF-2025-097',
      couple: 'Ishaan & Tara',
      eventDate: 'Dec 06–07, 2025',
      venue: 'Goa · Coastal Intimate',
      packageName: '2-Day Editorial Duo',
      paid: '₹1,10,000',
      total: '₹3,80,000',
      stageKey: 'confirmed',
      stageLabel: 'Booking Confirmed',
    },
  ];

  readonly storageRows: readonly StorageRow[] = [
    {
      bookingId: 'WF-2025-084',
      couple: 'Aarav & Meera',
      type: 'Raw Photo + Multi-Cam 4K',
      size: '1.4 TB',
      state: 'Active',
    },
    {
      bookingId: 'WF-2025-072',
      couple: 'Neha & Arjun',
      type: 'Edited Film + Color Master',
      size: '680 GB',
      state: 'Active',
    },
    {
      bookingId: 'WF-2024-118',
      couple: 'Sanya & Kunal',
      type: 'Full Wedding Archive',
      size: '1.1 TB',
      state: 'Deep Archive',
    },
  ];

  readonly currentStage = computed(() => {
    const key = this.activeStage();
    return this.eventStages.find((stage) => stage.key === key) ?? this.eventStages[0];
  });

  readonly filteredBookings = computed(() => {
    const filter = this.activeBookingFilter();
    if (filter === 'all') {
      return this.bookings;
    }
    return this.bookings.filter((item) => item.stageKey === filter);
  });

  selectTab(tab: PreviewTab): void {
    this.activeTab.set(tab);
  }

  selectStage(stage: EventStageKey): void {
    this.activeStage.set(stage);
  }

  selectBookingFilter(filter: BookingFilterKey): void {
    this.activeBookingFilter.set(filter);
  }
}
