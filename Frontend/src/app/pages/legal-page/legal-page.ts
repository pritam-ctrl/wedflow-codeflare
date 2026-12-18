import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { LEGAL_DOCUMENTS, PolicyKey } from '../../data/legal-pages.data';
import { SeoService } from '../../services/seo.service';

const POLICY_PATHS: Record<PolicyKey, string> = {
  terms: '/terms-of-service',
  privacy: '/privacy-policy',
  refund: '/refund-cancellation-policy',
};

@Component({
  selector: 'app-legal-page',
  imports: [RouterModule, Navbar, Footer],
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.scss',
})
export class LegalPage {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  private readonly policyKey = toSignal(
    this.route.data.pipe(map((data) => (data['policyKey'] as PolicyKey) ?? 'terms')),
    { initialValue: 'terms' as PolicyKey },
  );

  readonly doc = computed(() => LEGAL_DOCUMENTS[this.policyKey()]);

  constructor() {
    effect(() => {
      const currentDoc = this.doc();
      const path = POLICY_PATHS[currentDoc.key];
      this.seo.updatePageSeo({
        title: `${currentDoc.title} — WedFlow CRM`,
        description: currentDoc.summary,
        path,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: currentDoc.title, path },
        ],
        pageType: 'WebPage',
      });
    });
  }
}
