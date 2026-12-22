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

import { ChangeDetectionStrategy, Component, computed, effect, inject, type OnDestroy, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ZardButtonComponent } from '@common-ui/ui/button';

import type { ConsentMessage, ConsentPurpose } from '@/core/api/consent.models';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import type { StringKey } from '@/core/i18n/strings.en';
import { AlertComponent } from '@/shared/alert.component';
import { StatusBadgeComponent } from '@/shared/status-badge.component';

const MESSAGE_SECTIONS: { key: keyof Omit<ConsentMessage, 'audioUrl' | 'body'>; label: StringKey }[] = [
  { key: 'dataItems', label: 'details.dataItems' },
  { key: 'retention', label: 'details.retention' },
  { key: 'recipients', label: 'details.recipients' },
  { key: 'withdrawalInfo', label: 'details.withdrawalInfo' },
];

/** The signed-in beneficiary's consent: who gave it, each purpose, and withdraw buttons. */
@Component({
  selector: 'app-consent-details-page',
  imports: [RouterLink, ZardButtonComponent, AlertComponent, StatusBadgeComponent],
  templateUrl: './consent-details.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsentDetailsPage implements OnDestroy {
  protected readonly store = inject(ConsentStore);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly sections = computed(() => {
    const message = this.store.record()?.message;
    return message
      ? MESSAGE_SECTIONS.filter((s) => message[s.key].trim()).map((s) => ({ ...s, text: message[s.key] }))
      : [];
  });

  /** The confirmation after withdrawing, with the purpose named in the current language. */
  protected readonly withdrawn = computed(() => {
    const done = this.store.lastWithdrawal();
    if (!done) {
      return null;
    }
    const name =
      this.store.record()?.purposes.find((p) => p.purposeCode === done.purposeCode)?.name ?? done.purposeCode;
    return this.t(done.smsSent ? 'details.withdrawn' : 'details.withdrawnNoSms', { name });
  });

  constructor() {
    // Texts come from the server per language: reload when the language changes.
    effect(() => {
      const lang = this.i18n.lang();
      untracked(() => void this.store.load(lang));
    });
  }

  ngOnDestroy(): void {
    // The confirmation is shown once, on the return from withdrawing.
    this.store.lastWithdrawal.set(null);
  }

  protected retry(): void {
    void this.store.load(this.i18n.lang(), true);
  }

  protected canWithdraw(purpose: ConsentPurpose): boolean {
    return purpose.isWithdrawable && purpose.status === 'ACTIVE';
  }

  protected statusDate(purpose: ConsentPurpose): string {
    switch (purpose.status) {
      case 'WITHDRAWN':
        return purpose.withdrawnAt ? this.t('purpose.withdrawnOn', { date: this.i18n.date(purpose.withdrawnAt) }) : '';
      case 'EXPIRED':
        return purpose.validUntil ? this.t('purpose.endedOn', { date: this.i18n.date(purpose.validUntil) }) : '';
      default:
        return purpose.validUntil ? this.t('purpose.validUntil', { date: this.i18n.date(purpose.validUntil) }) : '';
    }
  }
}
