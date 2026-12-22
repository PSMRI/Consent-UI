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

import { inject, Injectable } from '@angular/core';

import type { ConsentRecord, PurposeState, PurposeStatus } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';

/** Readable text for the codes in a consent, shared by the list and details screens. */
@Injectable({ providedIn: 'root' })
export class ConsentText {
  private readonly i18n = inject(I18nService);
  private readonly t = this.i18n.t;

  givenBy(record: ConsentRecord): string {
    return record.consentingParty === 'GUARDIAN' ? this.t('details.guardian') : this.t('details.self');
  }

  mode(mode: string): string {
    return this.i18n.optional(`mode.${mode}`, mode);
  }

  event(eventType: string): string {
    return this.i18n.optional(`event.${eventType}`, eventType);
  }

  /** What was decided for a purpose in one consent. */
  decision(status: PurposeStatus): string {
    return this.i18n.optional(`decision.${status}`, this.t(`status.${status}`));
  }

  /** Dates that matter for a purpose as it stands now. */
  purposeNote(purpose: PurposeState): string {
    if (!purpose.validUntil) {
      return '';
    }
    const date = this.i18n.date(purpose.validUntil);
    if (purpose.status === 'EXPIRED') {
      return this.t('purpose.endedOn', { date });
    }
    return purpose.status === 'GRANTED' ? this.t('purpose.validUntil', { date }) : '';
  }

  canWithdraw(purpose: PurposeState | null): boolean {
    return !!purpose && purpose.isWithdrawable && purpose.status === 'GRANTED';
  }
}
