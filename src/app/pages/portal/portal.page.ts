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

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { I18nService } from '@/core/i18n/i18n.service';
import { PortalService } from '@/core/portal.service';
import { AlertComponent } from '@/shared/alert.component';

import { ConsentView } from '../consent/consent-view';
import { HelpPage } from '../help/help.page';
import { OtpStep } from '../otp/otp-step';
import { PhoneStep } from '../phone/phone-step';

/** The whole portal at /consent/?<consentId>: number -> OTP -> the consent, or Help. */
@Component({
  selector: 'app-portal-page',
  imports: [PhoneStep, OtpStep, ConsentView, HelpPage, AlertComponent],
  template: `
    @if (portal.showHelp()) {
      <app-help-page />
    } @else if (!portal.consentId) {
      <h1 class="text-2xl font-semibold">{{ t('app.title') }}</h1>
      <app-alert class="mt-4" tone="error" data-link-invalid>{{ t('error.LINK_INVALID') }}</app-alert>
    } @else {
      @switch (portal.step()) {
        @case ('phone') {
          <app-phone-step />
        }
        @case ('otp') {
          <app-otp-step />
        }
        @case ('consent') {
          <app-consent-view />
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortalPage {
  protected readonly portal = inject(PortalService);
  protected readonly t = inject(I18nService).t;
}
