import { Inject, Injectable, PLATFORM_ID, computed, output, signal, Component } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

export interface PricingPlanSelection {
  readonly planId: string;
  readonly planName: string;
  readonly priceLabel: string;
  readonly billingCycle: 'annual' | 'monthly';
  readonly currency: CurrencyCode;
}

export type CurrencyCode = 'INR' | 'USD';

export interface PricingTier {
  readonly id: string;
  readonly tag: string;
  readonly name: string;
  readonly summary: string;
  readonly inrMonthly: string;
  readonly inrAnnual: string;
  readonly usdMonthly: string;
  readonly usdAnnual: string;
  readonly popular?: boolean;
  readonly ctaLabel: string;
  readonly features: readonly string[];
}

function detectIsIndia(platformId: object): boolean {
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') {
      return true;
    }

    const locale = (navigator.language || '').toLowerCase();
    if (locale.endsWith('-in') || ['hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa'].includes(locale)) {
      return true;
    }
  } catch {
    return true;
  }

  return false;
}

@Component({
  selector: 'app-pricing',
  imports: [RevealOnScrollDirective],
  templateUrl: './pricing.html',
  styleUrl: './pricing.scss',
})
export class Pricing {
  isAnnual = signal(true);
  currency = signal<CurrencyCode>('INR');
  planSelected = output<PricingPlanSelection>();

  readonly regionLabel = computed(() =>
    this.currency() === 'INR' ? 'India pricing (INR)' : 'International pricing (USD)',
  );

  readonly tiers: readonly PricingTier[] = [
    {
      id: 'essential',
      tag: 'ESSENTIAL',
      name: 'Essential',
      summary: 'For solo photographers and boutique duos replacing spreadsheets.',
      inrMonthly: '₹1,999',
      inrAnnual: '₹1,599',
      usdMonthly: '$29',
      usdAnnual: '$23',
      ctaLabel: 'Start Free Trial',
      features: [
        'Up to 5 studio members & email OTP login',
        'Booking & client ledger with Excel import/export',
        'Reusable packages & payment schedules',
        'Automated client event reminders',
      ],
    },
    {
      id: 'studio-pro',
      tag: 'STUDIO PRO',
      name: 'Studio Pro',
      summary: 'For multi-crew wedding photography & cinematography teams.',
      inrMonthly: '₹4,499',
      inrAnnual: '₹3,599',
      usdMonthly: '$64',
      usdAnnual: '$51',
      popular: true,
      ctaLabel: 'Start Free Trial',
      features: [
        'Up to 15 team members & unlimited bookings',
        'Crew Assignment Board with % filled & stage badges',
        'Freelance Marketplace & work requests',
        'Automated client & pre-event crew details mails',
        'Raw / Edited booking storage tracking',
      ],
    },
    {
      id: 'enterprise',
      tag: 'ENTERPRISE',
      name: 'Enterprise',
      summary: 'For multi-city studios needing multiple branches & archive control.',
      inrMonthly: '₹8,999',
      inrAnnual: '₹7,199',
      usdMonthly: '$119',
      usdAnnual: '$95',
      ctaLabel: 'Contact Sales',
      features: [
        'Unlimited team members & studio branches',
        'Everything in Studio Pro',
        'Role-grouped team counts & custom permissions',
        'Deep Archive storage & restore management',
        'Dedicated onboarding & Excel migration',
      ],
    },
  ];

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.currency.set(detectIsIndia(platformId) ? 'INR' : 'USD');
  }

  toggleBilling(): void {
    this.isAnnual.update((annual) => !annual);
  }

  setCurrency(code: CurrencyCode): void {
    this.currency.set(code);
  }

  getDisplayPrice(tier: PricingTier): string {
    const annual = this.isAnnual();
    if (this.currency() === 'INR') {
      return annual ? tier.inrAnnual : tier.inrMonthly;
    }
    return annual ? tier.usdAnnual : tier.usdMonthly;
  }

  onSelectPlan(tier: PricingTier): void {
    this.planSelected.emit({
      planId: tier.id,
      planName: tier.name,
      priceLabel: this.getDisplayPrice(tier),
      billingCycle: this.isAnnual() ? 'annual' : 'monthly',
      currency: this.currency(),
    });
  }
}
