import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  private readonly router = inject(Router);
  isMobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  navigateToSection(fragment: string, event: Event): void {
    event.preventDefault();
    this.closeMobileMenu();

    const isLanding = this.router.url === '/' || this.router.url.startsWith('/#');
    if (isLanding) {
      this.router.navigate(['/'], { fragment, onSameUrlNavigation: 'reload' });
      window.dispatchEvent(new CustomEvent('wf:scroll-section', { detail: fragment }));
      return;
    }

    this.router.navigate(['/'], { fragment });
  }
}
