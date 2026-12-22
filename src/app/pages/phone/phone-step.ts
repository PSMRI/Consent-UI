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

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { type ConsentApiError, toConsentApiError } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';
import { PortalService } from '@/core/portal.service';
import { AlertComponent } from '@/shared/alert.component';
import { ErrorAlertComponent } from '@/shared/error-alert.component';
import { MOBILE_PATTERN, normalizeMobile } from '@/shared/forms';
import { ButtonComponent } from '@/shared/ui/button.component';
import { InputDirective } from '@/shared/ui/input.directive';

/** Step 1: the mobile number the consent SMS went to. Send OTP calls P1. */
@Component({
  selector: 'app-phone-step',
  imports: [ReactiveFormsModule, ButtonComponent, InputDirective, AlertComponent, ErrorAlertComponent],
  templateUrl: './phone-step.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhoneStep {
  protected readonly portal = inject(PortalService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly mobile = new FormControl(this.portal.phone(), { nonNullable: true });
  protected readonly form = new FormGroup({ mobile: this.mobile });
  protected readonly sending = signal(false);
  protected readonly invalid = signal(false);
  protected readonly error = signal<ConsentApiError | null>(null);

  protected async submit(): Promise<void> {
    const phone = normalizeMobile(this.mobile.value);
    this.invalid.set(!MOBILE_PATTERN.test(phone));
    if (this.invalid() || this.sending()) {
      return;
    }
    this.sending.set(true);
    this.error.set(null);
    try {
      await this.portal.sendOtp(phone);
    } catch (e) {
      const error = toConsentApiError(e);
      if (error.code === 'VALIDATION_FAILED') {
        this.invalid.set(true);
      } else {
        this.error.set(error);
      }
    } finally {
      this.sending.set(false);
    }
  }
}
