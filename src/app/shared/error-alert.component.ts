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

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import type { ConsentApiError } from '@/core/api/consent.models';
import { I18nService } from '@/core/i18n/i18n.service';

import { AlertComponent } from './alert.component';

/** An API error: the message for its code and, when the server sent one, the traceId for support. */
@Component({
  selector: 'app-error-alert',
  imports: [AlertComponent],
  template: `
    <app-alert tone="error">
      {{ i18n.error(error().code) }}
      @if (error().traceId) {
        <span class="mt-1 block text-xs opacity-80">{{ i18n.t('error.reference', { id: error().traceId! }) }}</span>
      }
    </app-alert>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ErrorAlertComponent {
  protected readonly i18n = inject(I18nService);
  readonly error = input.required<ConsentApiError>();
}
