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

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import type { ConsentNotice } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';
import type { StringKey } from '@/core/i18n/strings.en';
import { PortalService } from '@/core/portal.service';
import { StatusBadgeComponent } from '@/shared/status-badge.component';
import { ButtonComponent } from '@/shared/ui/button.component';

/** The notice sections after the body, in the order they are shown. */
const NOTICE_SECTIONS: { key: keyof ConsentNotice; label: StringKey }[] = [
  { key: 'dataItems', label: 'noticeText.dataItems' },
  { key: 'recipients', label: 'noticeText.recipients' },
  { key: 'retention', label: 'noticeText.retention' },
  { key: 'withdrawalInfo', label: 'noticeText.withdrawalInfo' },
  { key: 'grievanceInfo', label: 'noticeText.grievanceInfo' },
];

/** Step 3: the consent from the link, as P3 gives it. Text from the server is shown as plain text. */
@Component({
  selector: 'app-consent-view',
  imports: [StatusBadgeComponent, ButtonComponent],
  templateUrl: './consent-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsentView {
  protected readonly portal = inject(PortalService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly consent = this.portal.consent;

  /**
   * Withdraw consent shows how to withdraw today (staff or grievance officer): Consent-API has no
   * public withdraw call yet, so the page does not withdraw anything itself.
   */
  protected readonly withdrawInfo = signal(false);

  /** The beneficiary's name when Consent-API sends one, else "Your consent". */
  protected readonly heading = computed(() => {
    const name = this.consent()?.beneficiaryName?.trim();
    return name ? this.t('consent.headingNamed', { name }) : this.t('consent.heading');
  });

  /** The language the notice was shown in: the server's name for it, else from its code. */
  protected readonly language = computed(() => {
    const consent = this.consent();
    return consent?.notice?.languageName || (consent?.languageCode ? this.i18n.languageName(consent.languageCode) : '');
  });

  protected readonly programme = computed(() => {
    const consent = this.consent();
    const parts = [consent?.serviceLine];
    if (consent?.projectId != null) {
      parts.push(this.t('consent.project', { id: consent.projectId }));
    }
    return parts.filter(Boolean).join(' · ');
  });

  protected readonly noticeSections = computed(() => {
    const notice = this.consent()?.notice;
    return notice
      ? NOTICE_SECTIONS.filter((s) => (notice[s.key] as string | null)?.trim()).map((s) => ({
          label: s.label,
          text: notice[s.key] as string,
        }))
      : [];
  });

  protected label(prefix: 'party' | 'event' | 'mode', code: string): string {
    return this.i18n.optional(`${prefix}.${code}`, code);
  }
}
