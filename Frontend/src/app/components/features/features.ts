import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  QueryList,
  ViewChildren,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';
import { STUDIO_WORKFLOW_CARDS, StudioWorkflowCard } from '../../data/workflows.data';

@Component({
  selector: 'app-features',
  imports: [RouterModule, RevealOnScrollDirective],
  templateUrl: './features.html',
  styleUrl: './features.scss',
})
export class Features implements AfterViewInit, OnDestroy {
  @ViewChildren('stackCard') stackCards?: QueryList<ElementRef<HTMLElement>>;

  readonly cards: readonly StudioWorkflowCard[] = STUDIO_WORKFLOW_CARDS;
  cardScales = signal<number[]>(this.cards.map(() => 1));
  cardOpacities = signal<number[]>(this.cards.map(() => 1));

  private rafId: number | null = null;
  private scrollHandler?: () => void;

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const updateStackDepth = () => {
      this.rafId = null;
      const elements = this.stackCards?.toArray().map((ref) => ref.nativeElement) ?? [];
      if (elements.length === 0) {
        return;
      }

      const nextScales = [...this.cardScales()];
      const nextOpacities = [...this.cardOpacities()];

      for (let i = 0; i < elements.length; i++) {
        if (i === elements.length - 1) {
          nextScales[i] = 1;
          nextOpacities[i] = 1;
          continue;
        }

        const currentRect = elements[i].getBoundingClientRect();
        const nextRect = elements[i + 1].getBoundingClientRect();
        const overlapRange = Math.max(currentRect.height * 0.65, 180);
        const distance = nextRect.top - currentRect.top;
        const progress = Math.min(Math.max(1 - distance / overlapRange, 0), 1);

        nextScales[i] = Number((1 - progress * 0.04).toFixed(4));
        nextOpacities[i] = Number((1 - progress * 0.12).toFixed(4));
      }

      this.cardScales.set(nextScales);
      this.cardOpacities.set(nextOpacities);
    };

    this.scrollHandler = () => {
      if (this.rafId === null) {
        this.rafId = window.requestAnimationFrame(updateStackDepth);
      }
    };

    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    window.addEventListener('resize', this.scrollHandler, { passive: true });
    updateStackDepth();
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (this.scrollHandler) {
      window.removeEventListener('scroll', this.scrollHandler);
      window.removeEventListener('resize', this.scrollHandler);
    }

    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
    }
  }
}
