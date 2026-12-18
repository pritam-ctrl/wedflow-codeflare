import {
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Navbar } from '../../components/navbar/navbar';
import { Hero } from '../../components/hero/hero';
import { Features } from '../../components/features/features';
import { Dashboard } from '../../components/dashboard/dashboard';
import { Pricing, PricingPlanSelection } from '../../components/pricing/pricing';
import { Testimonials } from '../../components/testimonials/testimonials';
import { Faq } from '../../components/faq/faq';
import { Cta } from '../../components/cta/cta';
import { Policies } from '../../components/policies/policies';
import { Footer } from '../../components/footer/footer';
import { DemoEnquiryPayload, EnquiryModal } from '../../components/enquiry-modal/enquiry-modal';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-landing-page',
  imports: [
    Navbar,
    Hero,
    Features,
    Dashboard,
    Pricing,
    Testimonials,
    Faq,
    Cta,
    Policies,
    Footer,
    EnquiryModal,
  ],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss',
})
export class LandingPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  hydrateAllSections = signal(false);
  enquiryModalOpen = signal(false);
  enquiryQuery = signal(
    'Hi WedFlow team, I would like to schedule a studio demo for WedFlow CRM.',
  );
  enquiryContext = signal('STUDIO DEMO REQUEST');
  toastMessage = signal<string | null>(null);

  private toastTimer?: ReturnType<typeof setTimeout>;
  private scrollTimer?: ReturnType<typeof setTimeout>;
  private sectionScrollListener?: (event: Event) => void;

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {
    this.route.fragment
      .pipe(takeUntilDestroyed())
      .subscribe((fragment) => {
        if (fragment) {
          this.scrollToSection(fragment);
        }
      });
  }

  ngOnInit(): void {
    this.seo.updatePageSeo({
      title: 'WedFlow CRM — Workflow & Studio Management for Wedding Photography & Film Studios',
      description:
        'WedFlow CRM helps wedding photography and cinematography studios manage bookings, day-wise crew assignments, packages, client records, Raw/Edited storage, and automated emails.',
      path: '/',
      breadcrumbs: [{ name: 'Home', path: '/' }],
      includeSoftwareAndFaq: true,
      pageType: 'WebPage',
    });

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.sectionScrollListener = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) {
        this.scrollToSection(customEvent.detail);
      }
    };
    window.addEventListener('wf:scroll-section', this.sectionScrollListener);
  }

  onOpenEnquiry(plan?: PricingPlanSelection): void {
    if (plan) {
      const billingWord = plan.billingCycle === 'annual' ? 'annually' : 'monthly';
      this.enquiryContext.set(`${plan.planName.toUpperCase()} DEMO REQUEST`);
      this.enquiryQuery.set(
        `Hi WedFlow team, I'd like a demo for the ${plan.planName} plan (${plan.priceLabel}/month, billed ${billingWord} in ${plan.currency}).`,
      );
    } else {
      this.enquiryContext.set('STUDIO DEMO REQUEST');
      this.enquiryQuery.set(
        'Hi WedFlow team, I would like to schedule a studio demo for WedFlow CRM.',
      );
    }

    this.enquiryModalOpen.set(true);
    this.setBodyScrollLock(true);
  }

  onCloseEnquiry(): void {
    this.enquiryModalOpen.set(false);
    this.setBodyScrollLock(false);
  }

  onEnquirySubmitted(payload: DemoEnquiryPayload): void {
    this.toastMessage.set(
      `Thanks ${payload.name}! Your demo request has been received.`,
    );
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
    }, 4000);
  }

  onWatchDemo(): void {
    this.scrollToSection('dashboard-preview');
  }

  ngOnDestroy(): void {
    this.setBodyScrollLock(false);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }
    if (isPlatformBrowser(this.platformId) && this.sectionScrollListener) {
      window.removeEventListener('wf:scroll-section', this.sectionScrollListener);
    }
  }

  private scrollToSection(sectionId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.hydrateAllSections.set(true);

    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }

    let attempts = 0;
    const tryScroll = () => {
      const target = document.getElementById(sectionId);
      const pendingSkeletons = document.querySelectorAll('.wf-defer-skeleton').length;

      if (target && (pendingSkeletons === 0 || attempts >= 15)) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      attempts++;
      this.scrollTimer = setTimeout(tryScroll, 35);
    };

    this.scrollTimer = setTimeout(tryScroll, 20);
  }

  private setBodyScrollLock(locked: boolean): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
