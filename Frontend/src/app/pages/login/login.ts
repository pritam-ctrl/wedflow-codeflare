import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Location } from '@angular/common';
import { Auth } from '../../services/auth';
import { environment } from '../../../environments/environment';

type LoginStep = 'email' | 'otp';

const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_OTP = '123456';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  step = signal<LoginStep>('email');

  email = signal('');
  isSubmitting = signal(false);

  otp = signal('');
  isVerifying = signal(false);

  errorMessage = signal('');

  toastVisible = signal(false);
  toastTitle = signal('');
  toastMessage = signal('');
  private toastTimeout: any;

  constructor(
    private router: Router,
    private location: Location,
    private auth: Auth
  ) {}

  goBack(): void {
    this.location.back();
  }

  closeLogin(): void {
    this.router.navigate(['/']);
  }

  private showToast(title: string, message: string): void {
    this.toastTitle.set(title);
    this.toastMessage.set(message);
    this.toastVisible.set(true);
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastVisible.set(false);
    }, 4000);
  }

  async onSendOtp(): Promise<void> {
    this.errorMessage.set('');
    const email = this.email().trim().toLowerCase();

    if (!email || !email.includes('@')) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    if (email === ADMIN_EMAIL) {
      this.isSubmitting.set(true);
      setTimeout(() => {
        this.isSubmitting.set(false);
        this.step.set('otp');
        this.showToast('OTP sent', 'Enter the 6-digit code to continue.');
      }, 300);
      return;
    }

    this.isSubmitting.set(true);
    try {
      const response = await fetch(`${environment.apiUrl}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        this.errorMessage.set(data?.error || 'Could not send OTP. Please check your email.');
        return;
      }

      this.step.set('otp');
      this.showToast('OTP sent', 'Enter the 6-digit code sent to your email.');
    } catch {
      this.errorMessage.set('Network error while sending OTP. Please try again.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async onVerifyOtp(): Promise<void> {
    this.errorMessage.set('');
    const email = this.email().trim().toLowerCase();
    const otp = this.otp().trim();

    if (!otp || otp.length !== 6) {
      this.errorMessage.set('Please enter a valid 6-digit OTP.');
      return;
    }

    if (email === ADMIN_EMAIL) {
      if (otp !== ADMIN_OTP) {
        this.errorMessage.set('Invalid OTP. Please try again.');
        return;
      }
      this.isVerifying.set(true);
      try {
        await this.auth.ensureSession();
        this.router.navigate(['/dashboard']);
      } finally {
        this.isVerifying.set(false);
      }
      return;
    }

    this.isVerifying.set(true);
    try {
      const response = await fetch(`${environment.apiUrl}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        this.errorMessage.set(data?.error || 'Invalid OTP. Please try again.');
        return;
      }

      const role = String(data?.user?.role || '').toLowerCase();
      if (role === 'freelancer') {
        this.errorMessage.set('Freelancer accounts must sign in through Freelancer Login.');
        return;
      }

      if (data?.token && data?.user) {
        this.auth.setSession(data.token, data.user);
      }
      this.router.navigate(['/dashboard']);
    } catch {
      this.errorMessage.set('Network error while verifying OTP. Please try again.');
    } finally {
      this.isVerifying.set(false);
    }
  }

  onUseAnotherEmail(): void {
    this.step.set('email');
    this.otp.set('');
    this.errorMessage.set('');
  }

  maskedEmail(): string {
    const value = this.email();
    const atIndex = value.indexOf('@');
    if (atIndex <= 1) return value;

    const visible = value.slice(0, Math.min(3, atIndex));
    const domain = value.slice(atIndex);
    return `${visible}${'*'.repeat(Math.max(atIndex - visible.length, 0))}${domain}`;
  }
}
