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

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { environment } from '@env/environment';

import type { ConsentGrievance } from '@/core/api/consent.models';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import type { StringKey } from '@/core/i18n/strings.en';
import { SessionService } from '@/core/session/session.service';

const CONTACT_FIELDS: { key: keyof ConsentGrievance; label: StringKey }[] = [
  { key: 'officerName', label: 'help.officer' },
  { key: 'phone', label: 'help.phone' },
  { key: 'email', label: 'help.email' },
  { key: 'address', label: 'help.address' },
  { key: 'officeHours', label: 'help.hours' },
];

/** Grievance contact, other ways to withdraw, and the beneficiary's rights. Open to everyone. */
@Component({
  selector: 'app-help-page',
  imports: [RouterLink],
  templateUrl: './help.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpPage {
  private readonly store = inject(ConsentStore);
  protected readonly session = inject(SessionService);
  protected readonly t = inject(I18nService).t;

  /** The project's contact once signed in; the central one before that. */
  protected readonly contact = computed(() => {
    const grievance = (this.session.isSignedIn() && this.store.record()?.grievance) || environment.centralGrievance;
    return CONTACT_FIELDS.filter((f) => grievance[f.key]?.trim()).map((f) => ({
      ...f,
      value: grievance[f.key].trim(),
    }));
  });
  /** Ways to reach the officer, not just their title. */
  protected readonly reachable = computed(() =>
    this.contact().some((f) => f.key === 'phone' || f.key === 'email' || f.key === 'address'),
  );
}
