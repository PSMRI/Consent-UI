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
import { ConsentApiError, toConsentApiError } from '@/core/api/consent.models';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import { RESEND_SECONDS, SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { OTP_PATTERN } from '@/shared/forms';

/**
 * Second screen: the OTP sent by SMS. Once it is verified, Consent-API gives the consent from the
 * link and its patient, then all that patient's consents are shown.
 */
@Component({
  selector: 'app-otp-page',
  imports: [ReactiveFormsModule, ZardButtonComponent, ZardInputDirective, AlertComponent],
  templateUrl: './otp.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpPage {
  private readonly api = inject(ConsentApi);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);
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
  /** Wrong tries are used up: only a new OTP helps. */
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
      await this.api.verifyOtp(pending.challengeId, otp);
      // Verified: now Consent-API gives the consent, and through it the patient.
      const consent = await this.api.findConsent(pending.consentId);
      if (!consent.beneficiaryRegId) {
        throw new ConsentApiError('NOT_LINKED');
      }
      this.store.clear();
      this.session.signIn({
        consentId: pending.consentId,
        beneficiaryRegId: consent.beneficiaryRegId,
        challengeId: pending.challengeId,
        maskedPhone: pending.maskedPhone,
      });
      await this.router.navigate(['/self/consents']);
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
      const challenge = await this.api.sendOtp({ phone: pending.mobileNumber, consentId: pending.consentId });
      this.session.startOtp({
        ...pending,
        challengeId: challenge.challengeId,
        maskedPhone: challenge.maskedPhone,
        resendAt: Date.now() + RESEND_SECONDS * 1000,
      });
      this.otp.enable();
      this.now.set(Date.now());
      this.otp.setValue('');
      this.resent.set(true);
    } catch (e) {
      this.error.set(toConsentApiError(e));
    } finally {
      this.resending.set(false);
    }
  }

  /** Back to the first screen, with the number filled in to correct it. */
  protected changeDetails(): void {
    void this.router.navigate(['/self']);
  }
}
