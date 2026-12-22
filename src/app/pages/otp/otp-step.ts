/*
 * AMRIT – Accessible Medical Records via Integrated Technologies
 * Integrated EHR (Electronic Health Records) Solution
 *
 * Copyright (C) "Piramal Swasthya Management and Research Institute"
 *
 * This file is part of AMRIT.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see https://www.gnu.org/licenses/.
 */

import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { type ConsentApiError, toConsentApiError } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';
import { PortalService } from '@/core/portal.service';
import { ErrorAlertComponent } from '@/shared/error-alert.component';
import { OTP_PATTERN } from '@/shared/forms';
import { ButtonComponent } from '@/shared/ui/button.component';
import { InputDirective } from '@/shared/ui/input.directive';

/**
 * Step 2: the OTP. Verify calls P2, then P3 with the view token. The page never says whether the
 * number matched: a wrong OTP and a number not on record get the same message.
 */
@Component({
  selector: 'app-otp-step',
  imports: [ReactiveFormsModule, ButtonComponent, InputDirective, ErrorAlertComponent],
  templateUrl: './otp-step.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpStep {
  protected readonly portal = inject(PortalService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly otp = new FormControl('', { nonNullable: true });
  protected readonly form = new FormGroup({ otp: this.otp });
  protected readonly invalid = signal(false);
  protected readonly verifying = signal(false);
  protected readonly resending = signal(false);
  protected readonly resent = signal(false);
  protected readonly error = signal<ConsentApiError | null>(null);
  /** Too many tries on this challenge: only a new OTP helps. */
  protected readonly locked = computed(() => this.error()?.code === 'RATE_LIMITED');

  private readonly now = signal(Date.now());
  protected readonly resendInSeconds = computed(() =>
    Math.max(0, Math.ceil((this.portal.resendAt() - this.now()) / 1000)),
  );

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected async verify(): Promise<void> {
    const otp = this.otp.value.replace(/\D/g, '');
    this.invalid.set(!OTP_PATTERN.test(otp));
    if (this.invalid() || this.verifying() || this.locked()) {
      return;
    }
    this.verifying.set(true);
    this.error.set(null);
    this.resent.set(false);
    try {
      await this.portal.verifyOtp(otp);
    } catch (e) {
      const error = toConsentApiError(e);
      if (error.code === 'VALIDATION_FAILED') {
        this.invalid.set(true);
      } else {
        this.error.set(error);
        if (error.code === 'OTP_INVALID' || error.code === 'RATE_LIMITED') {
          this.otp.setValue('');
        }
      }
    } finally {
      this.verifying.set(false);
    }
  }

  protected async resend(): Promise<void> {
    if (this.resendInSeconds() > 0 || this.resending()) {
      return;
    }
    this.resending.set(true);
    this.error.set(null);
    this.resent.set(false);
    try {
      await this.portal.resendOtp();
      this.now.set(Date.now());
      this.otp.setValue('');
      this.resent.set(true);
    } catch (e) {
      this.error.set(toConsentApiError(e));
    } finally {
      this.resending.set(false);
    }
  }
}
