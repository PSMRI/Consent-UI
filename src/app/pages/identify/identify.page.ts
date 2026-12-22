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

import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ButtonComponent } from '@/shared/ui/button.component';
import { InputDirective } from '@/shared/ui/input.directive';

import { ConsentApi } from '@/core/api/consent-api';
import { toConsentApiError, type ConsentErrorCode } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';
import { RESEND_SECONDS, SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { MOBILE_PATTERN, normalizeMobile } from '@/shared/forms';

/**
 * First screen: only the mobile number. The Consent ID comes from the SMS link and is not shown.
 * Send OTP calls the OTP API straight away; the consent is looked up after the OTP is verified.
 */
@Component({
  selector: 'app-identify-page',
  imports: [ReactiveFormsModule, RouterLink, ButtonComponent, InputDirective, AlertComponent],
  templateUrl: './identify.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdentifyPage implements OnInit {
  private readonly api = inject(ConsentApi);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly form = new FormGroup({
    mobileNumber: new FormControl('', { nonNullable: true }),
  });
  protected readonly sending = signal(false);
  protected readonly error = signal<ConsentErrorCode | null>(null);
  protected readonly mobileInvalid = signal(false);
  /** From the SMS link (or kept from the OTP screen); null when the page was opened without it. */
  protected readonly consentId = signal<string | null>(null);

  ngOnInit(): void {
    // Back from "Change details" on the OTP screen, or from the SMS link.
    const pending = this.session.pendingOtp();
    this.consentId.set(pending?.consentId ?? this.session.linkConsentId());
    if (pending) {
      this.form.controls.mobileNumber.setValue(pending.mobileNumber);
    }
  }

  protected async submit(): Promise<void> {
    this.error.set(null);
    const consentId = this.consentId();
    const mobileNumber = normalizeMobile(this.form.controls.mobileNumber.value);
    this.mobileInvalid.set(!MOBILE_PATTERN.test(mobileNumber));
    if (!consentId || this.mobileInvalid() || this.sending()) {
      return;
    }
    this.sending.set(true);
    try {
      const challenge = await this.api.sendOtp({ phone: mobileNumber, consentId });
      this.session.startOtp({
        challengeId: challenge.challengeId,
        consentId,
        mobileNumber,
        maskedPhone: challenge.maskedPhone,
        resendAt: Date.now() + RESEND_SECONDS * 1000,
      });
      await this.router.navigate(['/self/otp']);
    } catch (e) {
      this.error.set(toConsentApiError(e).code);
    } finally {
      this.sending.set(false);
    }
  }
}
