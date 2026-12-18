import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { STUDIO_WORKFLOW_CARDS } from '../../data/workflows.data';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-workflow-detail',
  imports: [RouterModule, Navbar, Footer],
  templateUrl: './workflow-detail.html',
  styleUrl: './workflow-detail.scss',
})
export class WorkflowDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );

  readonly workflow = computed(() => {
    const currentSlug = this.slug();
    return (
      STUDIO_WORKFLOW_CARDS.find((card) => card.slug === currentSlug) ??
      STUDIO_WORKFLOW_CARDS[0]
    );
  });

  readonly otherWorkflows = computed(() => {
    const activeSlug = this.workflow().slug;
    return STUDIO_WORKFLOW_CARDS.filter((card) => card.slug !== activeSlug);
  });

  constructor() {
    effect(() => {
      const current = this.workflow();
      this.seo.updatePageSeo({
        title: `${current.title} — WedFlow CRM`,
        description: current.overview,
        path: `/workflow/${current.slug}`,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Workflows', path: '/#features' },
          { name: current.title, path: `/workflow/${current.slug}` },
        ],
        pageType: 'TechArticle',
      });
    });
  }
}
