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

import { ChangeDetectionStrategy, Component, inject, input, type OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ZardButtonComponent } from '@common-ui/ui/button';
import { ZardInputDirective } from '@common-ui/ui/input';

import { ConsentApi } from '@/core/api/consent-api';
import { toConsentApiError, type ConsentErrorCode } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';
import { SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { CONSENT_ID_PATTERN, MOBILE_PATTERN, normalizeConsentId, normalizeMobile } from '@/shared/forms';

/** First screen: Consent ID and mobile number, then an OTP is sent. */
@Component({
  selector: 'app-identify-page',
  imports: [ReactiveFormsModule, RouterLink, ZardButtonComponent, ZardInputDirective, AlertComponent],
  templateUrl: './identify.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdentifyPage implements OnInit {
  private readonly api = inject(ConsentApi);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  /** `?id=` from a link, to fill in the Consent ID. */
  readonly id = input<string>();

  protected readonly form = new FormGroup({
    consentId: new FormControl('', { nonNullable: true }),
    mobileNumber: new FormControl('', { nonNullable: true }),
  });
  protected readonly submitted = signal(false);
  protected readonly sending = signal(false);
  protected readonly error = signal<ConsentErrorCode | null>(null);
  protected readonly consentIdInvalid = signal(false);
  protected readonly mobileInvalid = signal(false);

  ngOnInit(): void {
    const id = this.id() ?? this.session.pendingOtp()?.consentId;
    if (id) {
      this.form.controls.consentId.setValue(normalizeConsentId(id));
    }
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    this.error.set(null);
    const consentId = normalizeConsentId(this.form.controls.consentId.value);
    const mobileNumber = normalizeMobile(this.form.controls.mobileNumber.value);
    this.consentIdInvalid.set(!CONSENT_ID_PATTERN.test(consentId));
    this.mobileInvalid.set(!MOBILE_PATTERN.test(mobileNumber));
    if (this.consentIdInvalid() || this.mobileInvalid() || this.sending()) {
      return;
    }
    this.sending.set(true);
    try {
      const response = await this.api.sendOtp({ consentId, mobileNumber, languageCode: this.i18n.lang() });
      this.session.startOtp({
        otpRef: response.otpRef,
        consentId,
        mobileNumber,
        resendAt: Date.now() + response.resendAfterSeconds * 1000,
      });
      await this.router.navigate(['/otp']);
    } catch (e) {
      this.error.set(toConsentApiError(e).code);
    } finally {
      this.sending.set(false);
    }
  }
}
