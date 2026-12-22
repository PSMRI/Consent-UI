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

import type { PurposeStatus } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';

const MUTED = 'bg-muted text-muted-foreground border-border';
const STYLES: Record<PurposeStatus, string> = {
  GRANTED: 'bg-success/10 text-success border-success/30',
  RECONSENT_REQUIRED: 'bg-warning/15 text-foreground border-warning/50',
  DENIED: MUTED,
  WITHDRAWN: MUTED,
  EXPIRED: MUTED,
  SUPERSEDED: MUTED,
};

@Component({
  selector: 'app-status-badge',
  template: `{{ i18n.t(key()) }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class StatusBadgeComponent {
  protected readonly i18n = inject(I18nService);
  readonly status = input.required<PurposeStatus>();
  protected readonly key = computed(() => `status.${this.status()}` as const);
  protected readonly classes = computed(
    () =>
      `inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[this.status()]}`,
  );
}
