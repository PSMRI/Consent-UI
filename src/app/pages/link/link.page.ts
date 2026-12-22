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
import { Router, RouterLink } from '@angular/router';

import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import { SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { CONSENT_ID_PATTERN, normalizeConsentId } from '@/shared/forms';

/**
 * Where the link in the consent SMS lands: /consent/<consentId>?lang=<code>
 * (I18nService reads `lang` from the address when the app starts).
 * Nothing about the consent is shown yet: the Consent ID is filled in on the first
 * screen, where the beneficiary adds their mobile number and verifies an OTP.
 */
@Component({
  selector: 'app-link-page',
  imports: [RouterLink, AlertComponent],
  templateUrl: './link.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkPage implements OnInit {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly store = inject(ConsentStore);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  /** From the path. */
  readonly consentId = input('');

  protected readonly invalid = signal(false);

  ngOnInit(): void {
    const consentId = normalizeConsentId(this.consentId());
    if (!CONSENT_ID_PATTERN.test(consentId)) {
      this.invalid.set(true);
      return;
    }
    // Already verified for this consent in this tab: straight to it.
    if (this.session.current()?.consentId === consentId) {
      void this.router.navigate(['/self/consents', consentId], { replaceUrl: true });
      return;
    }
    this.store.clear();
    this.session.openLink(consentId);
    // Replace the link in history, so Back does not open it again.
    void this.router.navigate(['/self'], { replaceUrl: true });
  }
}
