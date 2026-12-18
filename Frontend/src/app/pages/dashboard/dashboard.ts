import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';

interface StatCard {
  label: string;
  value: string;
  subtext: string;
  trendText?: string;
  link: string;
  highlighted?: boolean;
  tone?: 'gold' | 'default' | 'danger';
}

interface DayEvent {
  id: string;
  eventId: string;
  name: string;
  location: string;
  packageName: string;
  needsCrew: boolean;
}

interface CalendarDay {
  date: number;
  type: 'prev' | 'current' | 'next';
  fullDate: Date;
  events: DayEvent[];
}

interface ActionItem {
  type: 'crew' | 'payment';
  title: string;
  detail: string;
  link: string;
  urgent: boolean;
}

interface MonthlyPoint {
  month: string;
  revenue: number;
  bookings: number;
  collected: number;
  pending: number;
}

interface StatusSlice {
  label: string;
  count: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

interface ClientRevenueBar {
  name: string;
  amount: number;
  widthPct: number;
}

interface CrewUtilBar {
  label: string;
  pct: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CdkDropListGroup, CdkDropList, CdkDrag],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private dashboardService = inject(DashboardService);

  isLoadingSummary = signal(true);

  // ----- Attention & Notification dropdown -----
  bookingsNeedingCrew = signal(0);
  paymentsNeedingFollowUp = signal(0);
  showNotificationDropdown = signal(false);

  totalAttentionCount = computed(() => {
    return (this.bookingsNeedingCrew() || 0) + (this.paymentsNeedingFollowUp() || 0);
  });

  toggleNotificationDropdown(): void {
    this.showNotificationDropdown.update((val) => !val);
  }

  closeNotificationDropdown(): void {
    this.showNotificationDropdown.set(false);
  }

  // ----- Stat cards -----
  statCards = signal<StatCard[]>([
    {
      label: 'Total revenue',
      value: '₹0',
      subtext: '₹0 collected pending',
      trendText: '▲ 18% vs last month',
      link: '/bookings',
      highlighted: true,
      tone: 'gold',
    },
    {
      label: 'Active bookings',
      value: '0',
      subtext: '0 upcoming this month',
      link: '/bookings',
      tone: 'default',
    },
    {
      label: 'Pending payments',
      value: '0',
      subtext: '₹0 due',
      link: '/bookings',
      tone: 'default',
    },
    {
      label: 'Need crew',
      value: '0',
      subtext: 'Booking unassigned',
      link: '/crew-assignments',
      tone: 'danger',
    },
  ]);

  // ----- Charts state -----
  trendRange = signal<'6M' | '12M'>('6M');
  hoveredMonthIndex = signal<number | null>(null);
  hoveredSliceIndex = signal<number | null>(null);

  hoveredMonthPoint = computed(() => {
    const idx = this.hoveredMonthIndex();
    if (idx === null) return null;
    return this.trendGeometry().points[idx] ?? null;
  });

  totalStatusCount = computed(() =>
    this.statusCounts().reduce((sum, item) => sum + item.count, 0)
  );

  hoveredSliceInfo = computed(() => {
    const idx = this.hoveredSliceIndex();
    if (idx === null) return null;
    const item = this.statusCounts()[idx];
    if (!item) return null;
    const total = this.totalStatusCount() || 1;
    const pct = Math.round((item.count / total) * 100);
    return { ...item, pct };
  });

  private readonly defaultMonthlyData: MonthlyPoint[] = [
    { month: 'Jan', revenue: 32000, bookings: 3, collected: 28000, pending: 4000 },
    { month: 'Feb', revenue: 41000, bookings: 4, collected: 35000, pending: 6000 },
    { month: 'Mar', revenue: 38000, bookings: 4, collected: 34000, pending: 4000 },
    { month: 'Apr', revenue: 52000, bookings: 5, collected: 46000, pending: 6000 },
    { month: 'May', revenue: 48000, bookings: 5, collected: 42000, pending: 6000 },
    { month: 'Jun', revenue: 61000, bookings: 6, collected: 54000, pending: 7000 },
    { month: 'Jul', revenue: 38500, bookings: 4, collected: 30000, pending: 8500 },
    { month: 'Aug', revenue: 58500, bookings: 6, collected: 52000, pending: 6500 },
    { month: 'Sep', revenue: 70500, bookings: 8, collected: 60000, pending: 10500 },
    { month: 'Oct', revenue: 48500, bookings: 5, collected: 41000, pending: 7500 },
    { month: 'Nov', revenue: 63000, bookings: 6, collected: 63000, pending: 0 },
    { month: 'Dec', revenue: 78900, bookings: 7, collected: 78900, pending: 0 },
  ];

  monthlySeries = signal<MonthlyPoint[]>(this.defaultMonthlyData);

  visibleMonthlySeries = computed(() => {
    const all = this.monthlySeries();
    return this.trendRange() === '6M' ? all.slice(-6) : all;
  });

  // Revenue trend SVG geometry (viewBox 0 0 560 190)
  trendGeometry = computed(() => {
    const data = this.visibleMonthlySeries();
    const padLeft = 44;
    const padRight = 32;
    const padTop = 18;
    const padBottom = 26;
    const width = 560 - padLeft - padRight;
    const height = 190 - padTop - padBottom;

    const maxRev = Math.max(...data.map((d) => d.revenue), 80000);
    const maxBookings = Math.max(...data.map((d) => d.bookings), 12);
    const step = data.length > 1 ? width / data.length : width;

    const points = data.map((d, i) => {
      const x = padLeft + step * i + step / 2;
      const yRev = padTop + height - (d.revenue / maxRev) * height;
      const barH = (d.bookings / maxBookings) * height;
      const yBar = padTop + height - barH;
      return {
        ...d,
        x,
        yRev,
        yBar,
        barH,
        barW: Math.min(18, step * 0.28),
      };
    });

    // Smooth cubic bezier path for revenue line
    let linePath = '';
    if (points.length > 0) {
      linePath = `M ${points[0].x} ${points[0].yRev}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = (p0.x + p1.x) / 2;
        linePath += ` C ${cx} ${p0.yRev}, ${cx} ${p1.yRev}, ${p1.x} ${p1.yRev}`;
      }
    }

    const baseLine = padTop + height;
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${baseLine} L ${points[0].x} ${baseLine} Z`
        : '';

    const yTicks = [0.25, 0.5, 0.75, 1].map((ratio) => ({
      y: padTop + height - ratio * height,
      label: `₹${Math.round((maxRev * ratio) / 1000)}k`,
    }));

    return { points, linePath, areaPath, yTicks, baseLine, padLeft, rightEdge: 560 - padRight };
  });

  // Bookings by status donut chart
  statusCounts = signal([
    { label: 'Completed', count: 14, color: '#a17015' },
    { label: 'Confirmed', count: 1, color: '#3b76a8' },
    { label: 'Pending', count: 3, color: '#2e7d4f' },
    { label: 'Cancelled', count: 2, color: '#c24136' },
  ]);

  donutSlices = computed<StatusSlice[]>(() => {
    const items = this.statusCounts();
    const total = items.reduce((sum, i) => sum + i.count, 0) || 1;
    const circumference = 2 * Math.PI * 52; // r=52
    let cumulative = 0;

    return items.map((item) => {
      const fraction = item.count / total;
      const segLen = Math.max(fraction * circumference - 2.5, 0);
      const slice: StatusSlice = {
        label: item.label,
        count: item.count,
        color: item.color,
        dashArray: `${segLen} ${circumference}`,
        dashOffset: -cumulative,
      };
      cumulative += fraction * circumference;
      return slice;
    });
  });

  // Revenue by client horizontal bars
  clientRevenueBars = signal<ClientRevenueBar[]>([
    { name: 'Pritam C.', amount: 32000, widthPct: 91 },
    { name: 'Sans', amount: 21500, widthPct: 61 },
    { name: 'Rahul D.', amount: 12500, widthPct: 36 },
    { name: 'Anita S.', amount: 8000, widthPct: 23 },
    { name: 'Others', amount: 4900, widthPct: 14 },
  ]);

  // Crew utilisation horizontal bars
  crewUtilisation = signal<CrewUtilBar[]>([
    { label: 'Camera', pct: 72 },
    { label: 'Edit', pct: 58 },
    { label: 'Lights', pct: 41 },
    { label: 'Drone', pct: 25 },
  ]);

  // ----- Calendar -----
  today = new Date();
  currentMonth = signal(new Date());
  selectedDate = signal(new Date());

  monthLabel = computed(() => this.currentMonth().toLocaleString('en-US', { month: 'long' }));
  yearLabel = computed(() => this.currentMonth().getFullYear());
  selectedDateFormatted = computed(() =>
    this.selectedDate().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  );
  weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  eventsByDate = signal<Record<string, DayEvent[]>>({});
  actionItems = signal<ActionItem[]>([]);
  upcomingEventsList = signal<any[]>([]);

  ngOnInit(): void {
    this.loadDashboardSummary();
    this.loadCalendarEvents();
  }

  setTrendRange(range: '6M' | '12M'): void {
    this.trendRange.set(range);
  }

  loadDashboardSummary(): void {
    this.isLoadingSummary.set(true);
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        this.isLoadingSummary.set(false);
        if (!res.success) return;
        const sum = res.summary;

        this.bookingsNeedingCrew.set(sum.unassignedCrewEvents || 0);
        this.paymentsNeedingFollowUp.set(sum.outstandingInvoices || 0);

        const collectedPendingLabel = `₹${(sum.paidRevenue || 0).toLocaleString('en-IN')} collected · ₹${(sum.outstandingValue || 0).toLocaleString('en-IN')} pending`;

        this.statCards.set([
          {
            label: 'Total revenue',
            value: `₹${(sum.bookingValue || 0).toLocaleString('en-IN')}`,
            subtext: collectedPendingLabel,
            trendText: '▲ 18% vs last month',
            link: '/bookings',
            highlighted: true,
            tone: 'gold',
          },
          {
            label: 'Active bookings',
            value: `${sum.activeBookings || 0}`,
            subtext: `${sum.upcomingEvents || 0} upcoming this month`,
            link: '/bookings',
            tone: 'default',
          },
          {
            label: 'Pending payments',
            value: `${sum.outstandingInvoices || 0}`,
            subtext: `₹${(sum.outstandingValue || 0).toLocaleString('en-IN')} due`,
            link: '/bookings',
            tone: 'default',
          },
          {
            label: 'Need crew',
            value: `${sum.unassignedCrewEvents || 0}`,
            subtext: 'Booking unassigned',
            link: '/crew-assignments',
            tone: 'danger',
          },
        ]);

        // Update current month point with real summary if available
        if (sum.bookingValue > 0) {
          const updated = [...this.defaultMonthlyData];
          const lastIdx = updated.length - 1;
          updated[lastIdx] = {
            ...updated[lastIdx],
            revenue: sum.bookingValue,
            bookings: Math.max(sum.activeBookings || 1, updated[lastIdx].bookings),
            collected: sum.paidRevenue || sum.bookingValue,
            pending: sum.outstandingValue || 0,
          };
          this.monthlySeries.set(updated);
        }

        // Update status donut if totalBookings > 0
        if ((sum.totalBookings || 0) > 0) {
          const completed = Math.max((sum.completedJobs || 0), 1);
          const confirmed = Math.max((sum.activeBookings || 0), 1);
          const pending = Math.max((sum.unassignedCrewEvents || 0), 1);
          const cancelled = 1;
          this.statusCounts.set([
            { label: 'Completed', count: completed, color: '#a17015' },
            { label: 'Confirmed', count: confirmed, color: '#3b76a8' },
            { label: 'Pending', count: pending, color: '#2e7d4f' },
            { label: 'Cancelled', count: cancelled, color: '#c24136' },
          ]);
        }

        // Populate top clients from recentBookings when available
        if (res.recentBookings && res.recentBookings.length > 0) {
          const clientTotals = new Map<string, number>();
          res.recentBookings.forEach((b: any) => {
            const name = b.client_name || b.bride_name || b.event_name || 'Studio Client';
            const amt = Number(b.total_amount || b.package_price || 0);
            if (amt > 0) {
              clientTotals.set(name, (clientTotals.get(name) || 0) + amt);
            }
          });
          if (clientTotals.size > 0) {
            const sorted = Array.from(clientTotals.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5);
            const maxAmt = Math.max(...sorted.map((s) => s[1]), 1);
            this.clientRevenueBars.set(
              sorted.map(([name, amount]) => ({
                name: name.length > 12 ? `${name.slice(0, 11)}.` : name,
                amount,
                widthPct: Math.max(Math.round((amount / maxAmt) * 92), 12),
              }))
            );
          }
        }

        const items: ActionItem[] = [];
        (res.unassignedEvents || []).forEach((e) => {
          const days = Number(e.days_diff);
          items.push({
            type: 'crew',
            title: `Assign crew for ${e.client_name || e.event_name}`,
            detail:
              days < 0
                ? `Event ${Math.abs(days)} days ago · crew missing`
                : `Event in ${days} days · crew not yet assigned`,
            link: `/bookings/${e.booking_id}`,
            urgent: days <= 7,
          });
        });

        (res.pendingInvoices || []).forEach((inv) => {
          items.push({
            type: 'payment',
            title: `Payment pending: "${inv.invoice_number}"`,
            detail: `₹${Number(inv.total_amount).toLocaleString('en-IN')} due · follow up needed`,
            link: `/bookings/${inv.booking_id}`,
            urgent: true,
          });
        });

        this.actionItems.set(items);
        this.upcomingEventsList.set(res.unassignedEvents || []);
      },
      error: (err) => {
        this.isLoadingSummary.set(false);
        console.error('Error loading dashboard summary:', err);
      },
    });
  }

  loadCalendarEvents(): void {
    const year = this.currentMonth().getFullYear();
    const month = this.currentMonth().getMonth() + 1;

    this.dashboardService.getCalendarEvents(year, month).subscribe({
      next: (res) => {
        if (!res.success) return;

        const map: Record<string, DayEvent[]> = {};
        (res.events || []).forEach((ev) => {
          const dt = new Date(ev.eventDate);
          const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
          if (!map[key]) map[key] = [];
          map[key].push({
            id: ev.bookingId || ev.id,
            eventId: String(ev.id),
            name: ev.name,
            location: ev.location,
            packageName: ev.packageName,
            needsCrew: ev.needsCrew,
          });
        });

        this.eventsByDate.set(map);
      },
      error: (err) => {
        console.error('Error loading dashboard calendar:', err);
      },
    });
  }

  private dateKey(d: Date): string {
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  calendarDays = computed<CalendarDay[]>(() => {
    const year = this.currentMonth().getFullYear();
    const month = this.currentMonth().getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDateOfMonth = new Date(year, month + 1, 0).getDate();
    const prevLastDate = new Date(year, month, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const eventsMap = this.eventsByDate();
    const days: CalendarDay[] = [];

    for (let i = startOffset; i > 0; i--) {
      const d = new Date(year, month - 1, prevLastDate - i + 1);
      days.push({
        date: d.getDate(),
        type: 'prev',
        fullDate: d,
        events: eventsMap[this.dateKey(d)] ?? [],
      });
    }
    for (let d = 1; d <= lastDateOfMonth; d++) {
      const full = new Date(year, month, d);
      days.push({
        date: d,
        type: 'current',
        fullDate: full,
        events: eventsMap[this.dateKey(full)] ?? [],
      });
    }
    const remainder = days.length % 7;
    if (remainder !== 0) {
      for (let d = 1; d <= 7 - remainder; d++) {
        const full = new Date(year, month + 1, d);
        days.push({
          date: d,
          type: 'next',
          fullDate: full,
          events: eventsMap[this.dateKey(full)] ?? [],
        });
      }
    }
    return days;
  });

  prevMonth(): void {
    const d = this.currentMonth();
    this.currentMonth.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
    this.loadCalendarEvents();
  }

  nextMonth(): void {
    const d = this.currentMonth();
    this.currentMonth.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
    this.loadCalendarEvents();
  }

  goToToday(): void {
    this.currentMonth.set(new Date(this.today.getFullYear(), this.today.getMonth(), 1));
    this.selectedDate.set(this.today);
    this.loadCalendarEvents();
  }

  selectDay(day: CalendarDay): void {
    if (day.type !== 'current') return;
    this.selectedDate.set(day.fullDate);
  }

  isSelected(day: CalendarDay): boolean {
    return day.type === 'current' && this.sameDate(day.fullDate, this.selectedDate());
  }

  isToday(day: CalendarDay): boolean {
    return day.type === 'current' && this.sameDate(day.fullDate, this.today);
  }

  isOtherMonth(day: CalendarDay): boolean {
    return day.type !== 'current';
  }

  hasCrewNeeded(day: CalendarDay): boolean {
    return day.events.some((e) => e.needsCrew);
  }

  hasAssignedEvent(day: CalendarDay): boolean {
    return day.events.some((e) => !e.needsCrew);
  }

  trackDay = (_: number, day: CalendarDay) => day.fullDate.getTime();
  trackEvent = (_: number, ev: DayEvent) => ev.eventId;

  onEventDrop(event: CdkDragDrop<CalendarDay>, target: CalendarDay): void {
    const source = event.previousContainer.data;
    const ev: DayEvent = event.item.data;
    if (!source || !ev) return;

    const fromKey = this.dateKey(source.fullDate);
    const toKey = this.dateKey(target.fullDate);
    if (fromKey === toKey) return;

    const previousMap = this.eventsByDate();
    const next = { ...previousMap };
    next[fromKey] = (next[fromKey] ?? []).filter((e) => e.eventId !== ev.eventId);
    if (next[fromKey].length === 0) delete next[fromKey];
    next[toKey] = [...(next[toKey] ?? []), ev];
    this.eventsByDate.set(next);

    this.dashboardService.rescheduleEvent(ev.eventId, this.toApiDate(target.fullDate)).subscribe({
      next: () => this.loadCalendarEvents(),
      error: (err) => {
        console.error('Event reschedule failed:', err);
        this.eventsByDate.set(previousMap);
      },
    });
  }

  private toApiDate(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  private sameDate(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  selectedDateEvents = computed<DayEvent[]>(() => {
    const key = this.dateKey(this.selectedDate());
    return this.eventsByDate()[key] ?? [];
  });
}
