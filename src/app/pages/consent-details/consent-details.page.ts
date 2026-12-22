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

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ButtonComponent } from '@/shared/ui/button.component';

import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import { SessionService } from '@/core/session/session.service';
import { AlertComponent } from '@/shared/alert.component';
import { ConsentText } from '@/shared/consent-text.service';
import { StatusBadgeComponent } from '@/shared/status-badge.component';

/** One consent in full: when, by whom and how it was given, what was decided, and each purpose now. */
@Component({
  selector: 'app-consent-details-page',
  imports: [RouterLink, ButtonComponent, AlertComponent, StatusBadgeComponent],
  templateUrl: './consent-details.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsentDetailsPage {
  protected readonly store = inject(ConsentStore);
  protected readonly session = inject(SessionService);
  protected readonly text = inject(ConsentText);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  /** From the route, `consents/:consentId`. */
  readonly consentId = input.required<string>();

  protected readonly record = computed(
    () => this.store.history().find((r) => r.consentId === this.consentId()) ?? null,
  );

  /** Each purpose of this consent: what was decided then, and where it stands now. */
  protected readonly purposes = computed(() =>
    (this.record()?.purposes ?? []).map((decided) => ({
      code: decided.purposeCode,
      name: this.store.purposeName(decided.purposeCode),
      decided: decided.status,
      now: this.store.purpose(decided.purposeCode),
    })),
  );

  constructor() {
    void this.store.load();
  }

  protected retry(): void {
    void this.store.load(true);
  }
}
