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

import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ZardButtonComponent } from '@common-ui/ui/button';
import { ZardInputDirective } from '@common-ui/ui/input';

import { WITHDRAW_REASONS, type ConsentErrorCode, type WithdrawReason } from '@/core/api/consent.models';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import type { StringKey } from '@/core/i18n/strings.en';
import { AlertComponent } from '@/shared/alert.component';

export const REASON_TEXT_MAX_LENGTH = 500;

/** Confirms withdrawing one purpose, says what it means, and asks why (optional). */
@Component({
  selector: 'app-withdraw-page',
  imports: [ReactiveFormsModule, RouterLink, ZardButtonComponent, ZardInputDirective, AlertComponent],
  templateUrl: './withdraw.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WithdrawPage {
  private readonly router = inject(Router);
  protected readonly store = inject(ConsentStore);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  /** From the route, `consent/withdraw/:purposeCode`. */
  readonly purposeCode = input.required<string>();

  protected readonly reasons: { code: WithdrawReason; label: StringKey }[] = WITHDRAW_REASONS.map((code) => ({
    code,
    label: `withdraw.reason.${code}` as const,
  }));
  protected readonly effects: StringKey[] = [
    'withdraw.effectStop',
    'withdraw.effectCare',
    'withdraw.effectPast',
    'withdraw.effectAgain',
  ];
  protected readonly reasonTextMax = REASON_TEXT_MAX_LENGTH;
  protected readonly reason = new FormControl<WithdrawReason | null>(null);
  protected readonly reasonText = new FormControl('', { nonNullable: true });
  protected readonly form = new FormGroup({ reason: this.reason, reasonText: this.reasonText });
  protected readonly selectedReason = signal<WithdrawReason | null>(null);
  protected readonly submitting = signal(false);
  protected readonly error = signal<ConsentErrorCode | null>(null);

  protected readonly purpose = computed(
    () => this.store.record()?.purposes.find((p) => p.purposeCode === this.purposeCode()) ?? null,
  );
  protected readonly available = computed(() => {
    const purpose = this.purpose();
    return !!purpose && purpose.isWithdrawable && purpose.status === 'ACTIVE';
  });

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      untracked(() => void this.store.load(lang));
    });
    this.reason.valueChanges.subscribe((value) => this.selectedReason.set(value));
  }

  protected async confirm(): Promise<void> {
    const purpose = this.purpose();
    if (!purpose || !this.available() || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    const reasonCode = this.reason.value;
    const reasonText = reasonCode === 'OTHER' ? this.reasonText.value.trim().slice(0, REASON_TEXT_MAX_LENGTH) : '';
    const code = await this.store.withdraw({
      purposeCode: purpose.purposeCode,
      reasonCode,
      reasonText: reasonText || null,
      languageCode: this.i18n.lang(),
    });
    this.submitting.set(false);
    if (code === null) {
      await this.router.navigate(['/consent']);
    } else if (code !== 'SESSION_EXPIRED') {
      this.error.set(code);
      if (code === 'ALREADY_WITHDRAWN' || code === 'NOT_WITHDRAWABLE') {
        void this.store.load(this.i18n.lang(), true);
      }
    }
  }
}
