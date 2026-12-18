import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { SeoService } from '../../services/seo.service';

export type BlogCategory = 'All' | 'Crew & Ops' | 'Client Experience' | 'Storage';

const CATEGORY_TO_SLUG: Record<BlogCategory, string> = {
  All: 'all',
  'Crew & Ops': 'crew-ops',
  'Client Experience': 'client-experience',
  Storage: 'storage',
};

const SLUG_TO_CATEGORY: Record<string, BlogCategory> = {
  all: 'All',
  'crew-ops': 'Crew & Ops',
  'client-experience': 'Client Experience',
  storage: 'Storage',
};

export interface BlogArticle {
  readonly id: string;
  readonly category: Exclude<BlogCategory, 'All'>;
  readonly readTime: string;
  readonly date: string;
  readonly title: string;
  readonly excerpt: string;
  readonly takeaways: readonly string[];
}

@Component({
  selector: 'app-blog',
  imports: [RouterModule, Navbar, Footer],
  templateUrl: './blog.html',
  styleUrl: './blog.scss',
})
export class Blog implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  selectedCategory = signal<BlogCategory>('All');
  expandedId = signal<string | null>('whatsapp-to-crew-board');
  activeSlug = signal<string | null>(null);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const rawSlug = (params.get('slug') || '').toLowerCase();
      if (!rawSlug) {
        this.activeSlug.set(null);
        this.selectedCategory.set('All');
        this.updateSeoForCurrent();
        return;
      }

      const matchedCategory = SLUG_TO_CATEGORY[rawSlug];
      if (matchedCategory) {
        this.selectedCategory.set(matchedCategory);
        this.activeSlug.set(matchedCategory === 'All' ? null : rawSlug);
        this.updateSeoForCurrent();
        return;
      }

      const matchedArticle = this.articles.find((a) => a.id.toLowerCase() === rawSlug);
      if (matchedArticle) {
        this.selectedCategory.set('All');
        this.expandedId.set(matchedArticle.id);
        this.activeSlug.set(matchedArticle.id);
        this.updateSeoForCurrent();
      }
    });
  }

  ngOnInit(): void {
    this.updateSeoForCurrent();
  }

  private updateSeoForCurrent(): void {
    const slug = this.activeSlug();
    const label = this.activeBreadcrumbLabel();
    const path = slug ? `/blog/${slug}` : '/blog';
    const breadcrumbs = [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
    ];
    if (label) {
      breadcrumbs.push({ name: label, path });
    }

    this.seo.updatePageSeo({
      title: label
        ? `${label} — WedFlow CRM Blog`
        : 'Studio Journal & Wedding CRM Guides — WedFlow CRM Blog',
      description:
        'Practical guides on wedding crew assignment boards, percentage payment schedules, and Raw-to-Deep Archive footage workflows.',
      path,
      breadcrumbs,
      pageType: 'CollectionPage',
    });
  }

  readonly activeBreadcrumbLabel = computed(() => {
    const slug = this.activeSlug();
    if (!slug) return null;
    const cat = SLUG_TO_CATEGORY[slug];
    if (cat && cat !== 'All') return cat;
    const article = this.articles.find((a) => a.id === slug);
    return article ? article.title : null;
  });

  readonly categories: readonly BlogCategory[] = [
    'All',
    'Crew & Ops',
    'Client Experience',
    'Storage',
  ];

  readonly articles: readonly BlogArticle[] = [
    {
      id: 'whatsapp-to-crew-board',
      category: 'Crew & Ops',
      readTime: '4 min read',
      date: 'November 2025',
      title: 'How to replace 10 wedding WhatsApp groups with one Crew Assignment Board',
      excerpt:
        'Peak wedding weekends fall apart when Mehendi, Sangeet, and Wedding roles sit inside buried chat threads. Here is a calm per-stage checklist.',
      takeaways: [
        'Track pending roles, % filled, and days-left badges before wedding week begins.',
        'Assign Photographers, Cinematographers, Drone Operators, and Editors per stage.',
        'Send automated pre-event crew details emails instead of forwarding phone numbers manually.',
      ],
    },
    {
      id: 'reusable-wedding-packages',
      category: 'Client Experience',
      readTime: '5 min read',
      date: 'October 2025',
      title: 'Structuring percentage payment schedules for multi-day destination weddings',
      excerpt:
        'Tie booking confirmation, pre-event installments, and final delivery conditions directly to reusable package templates.',
      takeaways: [
        'Define package duration, day-wise crew requirements, and deliverables once.',
        'Automate client reminders ahead of every milestone due date.',
        'Keep Booking ID, paid amount, and workflow stage visible in one ledger.',
      ],
    },
    {
      id: 'raw-to-deep-archive',
      category: 'Storage',
      readTime: '3 min read',
      date: 'September 2025',
      title: 'Raw ingest to Deep Archive: keeping 4K wedding footage traceable per booking',
      excerpt:
        'Stop guessing which external hard drive holds Sangeet raw clips versus color-graded wedding films by logging every upload per Booking ID.',
      takeaways: [
        'Separate Raw and Edited uploads across Photo and Video deliverables.',
        'Monitor total studio storage allocation before peak season hits.',
        'Move delivered weddings into Deep Archive and restore cleanly on request.',
      ],
    },
  ];

  readonly filteredArticles = computed(() => {
    const category = this.selectedCategory();
    if (category === 'All') {
      return this.articles;
    }
    return this.articles.filter((article) => article.category === category);
  });

  selectCategory(category: BlogCategory): void {
    this.selectedCategory.set(category);
    if (category === 'All') {
      this.activeSlug.set(null);
      this.router.navigate(['/blog']);
    } else {
      const slug = CATEGORY_TO_SLUG[category];
      this.activeSlug.set(slug);
      this.router.navigate(['/blog', slug]);
    }
    this.updateSeoForCurrent();
  }

  toggleArticle(id: string): void {
    const next = this.expandedId() === id ? null : id;
    this.expandedId.set(next);
    if (next) {
      this.activeSlug.set(next);
      this.router.navigate(['/blog', next]);
    } else {
      this.activeSlug.set(null);
      this.router.navigate(['/blog']);
    }
    this.updateSeoForCurrent();
  }
}
