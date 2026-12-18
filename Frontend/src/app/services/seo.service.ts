import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LANDING_FAQ_ITEMS } from '../components/faq/faq';

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export interface PageSeoConfig {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly breadcrumbs: readonly BreadcrumbItem[];
  readonly includeSoftwareAndFaq?: boolean;
  readonly pageType?: 'WebPage' | 'CollectionPage' | 'TechArticle';
}

const SITE_ORIGIN = 'https://wedflowcrm.com';
const JSONLD_SCRIPT_ID = 'wf-route-jsonld';
const CANONICAL_LINK_ID = 'wf-canonical-link';

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  updatePageSeo(config: PageSeoConfig): void {
    const origin = this.getOrigin();
    const fullUrl = `${origin}${config.path}`;

    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ property: 'og:title', content: config.title });
    this.metaService.updateTag({ property: 'og:description', content: config.description });
    this.metaService.updateTag({ property: 'og:url', content: fullUrl });

    this.updateCanonicalLink(fullUrl);
    this.updateStructuredData(config, origin, fullUrl);
  }

  private getOrigin(): string {
    if (isPlatformBrowser(this.platformId) && this.document.location?.origin) {
      return this.document.location.origin;
    }
    return SITE_ORIGIN;
  }

  private updateCanonicalLink(href: string): void {
    let link = this.document.getElementById(CANONICAL_LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.id = CANONICAL_LINK_ID;
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = href;
  }

  private updateStructuredData(config: PageSeoConfig, origin: string, fullUrl: string): void {
    const organizationId = `${origin}/#organization`;
    const websiteId = `${origin}/#website`;

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: 'WedFlow CRM',
        legalName: 'MAHAKARSHAN TECHNOLOGIES',
        url: origin,
        logo: {
          '@type': 'ImageObject',
          url: `${origin}/assests/images/wedflow-logo.png`,
        },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'hello@wedflowcrm.com',
          telephone: '+91-7980510164',
        },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: 'WedFlow CRM',
        url: origin,
        publisher: { '@id': organizationId },
      },
      {
        '@type': config.pageType ?? 'WebPage',
        '@id': `${fullUrl}#webpage`,
        url: fullUrl,
        name: config.title,
        description: config.description,
        isPartOf: { '@id': websiteId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${fullUrl}#breadcrumb`,
        itemListElement: config.breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${origin}${crumb.path}`,
        })),
      },
    ];

    if (config.includeSoftwareAndFaq) {
      graph.push(
        {
          '@type': 'SoftwareApplication',
          name: 'WedFlow CRM',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url: origin,
          publisher: { '@id': organizationId },
          description: config.description,
          offers: [
            {
              '@type': 'Offer',
              name: 'Essential (India)',
              price: '1599',
              priceCurrency: 'INR',
            },
            {
              '@type': 'Offer',
              name: 'Studio Pro (India)',
              price: '3599',
              priceCurrency: 'INR',
            },
            {
              '@type': 'Offer',
              name: 'Essential (Global)',
              price: '23',
              priceCurrency: 'USD',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: LANDING_FAQ_ITEMS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      );
    }

    let script = this.document.getElementById(JSONLD_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSONLD_SCRIPT_ID;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }
}
