import { Component, output } from '@angular/core';
import { RevealOnScrollDirective } from '../../directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-cta',
  imports: [RevealOnScrollDirective],
  templateUrl: './cta.html',
  styleUrl: './cta.scss',
})
export class Cta {
  openEnquiryRequested = output<void>();
  exploreWorkspaceRequested = output<void>();

  onStartTrial(): void {
    this.openEnquiryRequested.emit();
  }

  onExploreWorkspace(): void {
    this.exploreWorkspaceRequested.emit();
  }
}
