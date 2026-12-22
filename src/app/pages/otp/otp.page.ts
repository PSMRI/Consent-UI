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
import { Router } from '@angular/router';

import { ZardButtonComponent } from '@common-ui/ui/button';
import { ZardInputDirective } from '@common-ui/ui/input';

import { ConsentApi } from '@/core/api/consent-api';
import { toConsentApiError, type ConsentApiError } from '@/core/api/consent.models';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import { SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { OTP_PATTERN } from '@/shared/forms';

/** Second screen: the OTP sent by SMS. */
@Component({
  selector: 'app-otp-page',
  imports: [ReactiveFormsModule, ZardButtonComponent, ZardInputDirective, AlertComponent],
  templateUrl: './otp.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpPage {
  private readonly api = inject(ConsentApi);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly store = inject(ConsentStore);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly otp = new FormControl('', { nonNullable: true });
  protected readonly form = new FormGroup({ otp: this.otp });
  protected readonly formatInvalid = signal(false);
  protected readonly verifying = signal(false);
  protected readonly resending = signal(false);
  protected readonly resent = signal(false);
  protected readonly error = signal<ConsentApiError | null>(null);
  /** Wrong tries are used up: only starting again helps. */
  protected readonly locked = computed(() => this.error()?.code === 'TOO_MANY_ATTEMPTS');

  private readonly now = signal(Date.now());
  protected readonly resendInSeconds = computed(() => {
    const resendAt = this.session.pendingOtp()?.resendAt ?? 0;
    return Math.max(0, Math.ceil((resendAt - this.now()) / 1000));
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected async verify(): Promise<void> {
    const pending = this.session.pendingOtp();
    const otp = this.otp.value.replace(/\D/g, '');
    this.formatInvalid.set(!OTP_PATTERN.test(otp));
    if (!pending || this.formatInvalid() || this.verifying() || this.locked()) {
      return;
    }
    this.verifying.set(true);
    this.error.set(null);
    this.resent.set(false);
    try {
      const response = await this.api.verifyOtp({ otpRef: pending.otpRef, otp });
      this.store.clear();
      this.session.signIn(response.sessionToken, response.expiresInSeconds);
      await this.router.navigate(['/consent']);
    } catch (e) {
      const error = toConsentApiError(e);
      this.error.set(error);
      this.otp.setValue('');
      if (error.code === 'TOO_MANY_ATTEMPTS') {
        this.otp.disable();
      }
    } finally {
      this.verifying.set(false);
    }
  }

  protected async resend(): Promise<void> {
    const pending = this.session.pendingOtp();
    if (!pending || this.resendInSeconds() > 0 || this.resending()) {
      return;
    }
    this.resending.set(true);
    this.error.set(null);
    this.resent.set(false);
    try {
      const response = await this.api.sendOtp({
        consentId: pending.consentId,
        mobileNumber: pending.mobileNumber,
        languageCode: this.i18n.lang(),
      });
      this.session.startOtp({
        ...pending,
        otpRef: response.otpRef,
        resendAt: Date.now() + response.resendAfterSeconds * 1000,
      });
      this.now.set(Date.now());
      this.otp.setValue('');
      this.resent.set(true);
    } catch (e) {
      this.error.set(toConsentApiError(e));
    } finally {
      this.resending.set(false);
    }
  }

  protected changeDetails(): void {
    const consentId = this.session.pendingOtp()?.consentId;
    this.session.clearOtp();
    void this.router.navigate(['/'], { queryParams: consentId ? { id: consentId } : {} });
  }
}
