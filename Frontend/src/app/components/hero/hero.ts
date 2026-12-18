import { Component, output, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-hero',
  imports: [RouterModule, RevealOnScrollDirective],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  /** Temporarily hidden on landing page; flip to true to restore without deleting markup. */
  readonly showTalentLink = false;
  heroImageFailed = signal(false);

  openEnquiryRequested = output<void>();
  watchDemoRequested = output<void>();

  onStartTrial(): void {
    this.openEnquiryRequested.emit();
  }

  onWatchDemo(): void {
    this.watchDemoRequested.emit();
  }

  onHeroImageError(): void {
    this.heroImageFailed.set(true);
  }
}
