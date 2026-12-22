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

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type AlertTone = 'info' | 'success' | 'error';

const TONES: Record<AlertTone, string> = {
  info: 'border-info/40 bg-info/10',
  success: 'border-success/40 bg-success/10',
  error: 'border-destructive/40 bg-destructive/10 text-destructive',
};

/** A message box. Errors are announced at once by screen readers; the rest politely. */
@Component({
  selector: 'app-alert',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.role]': "tone() === 'error' ? 'alert' : 'status'",
  },
})
export class AlertComponent {
  readonly tone = input<AlertTone>('info');
  protected readonly classes = computed(() => `block rounded-lg border px-4 py-3 text-sm ${TONES[this.tone()]}`);
}
