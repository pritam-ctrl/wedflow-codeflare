import {
  Component,
  HostListener,
  OnChanges,
  SimpleChanges,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

export interface DemoEnquiryPayload {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly query: string;
}

@Component({
  selector: 'app-enquiry-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './enquiry-modal.html',
  styleUrl: './enquiry-modal.scss',
})
export class EnquiryModal implements OnChanges {
  private readonly fb = inject(FormBuilder);

  isOpen = input<boolean>(false);
  initialQuery = input<string>(
    'Hi WedFlow team, I would like to schedule a studio demo for WedFlow CRM.',
  );
  contextLabel = input<string>('STUDIO DEMO REQUEST');

  closed = output<void>();
  submitted = output<DemoEnquiryPayload>();

  submitAttempted = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    query: ['', [Validators.required, Validators.minLength(5)]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialQuery'] || (changes['isOpen'] && this.isOpen())) {
      this.form.patchValue({ query: this.initialQuery() });
      this.submitAttempted.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }

  close(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  onSubmit(): void {
    this.submitAttempted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    this.submitted.emit(payload);
    this.form.reset({
      name: '',
      email: '',
      phone: '',
      query: this.initialQuery(),
    });
    this.submitAttempted.set(false);
    this.close();
  }
}
