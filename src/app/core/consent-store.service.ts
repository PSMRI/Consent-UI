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

import { inject, Injectable, signal } from '@angular/core';

import { ConsentApi } from './api/consent-api';
import {
  toConsentApiError,
  type ConsentErrorCode,
  type ConsentRecord,
  type WithdrawRequest,
} from './api/consent.models';
import { SessionService } from './session/session.service';

/** The beneficiary's consent record, shared by the details and withdraw screens. */
@Injectable({ providedIn: 'root' })
export class ConsentStore {
  private readonly api = inject(ConsentApi);
  private readonly session = inject(SessionService);

  readonly record = signal<ConsentRecord | null>(null);
  readonly loading = signal(false);
  readonly error = signal<ConsentErrorCode | null>(null);
  /** Last withdrawal, for the confirmation shown on the details screen. */
  readonly lastWithdrawal = signal<{ purposeCode: string; smsSent: boolean } | null>(null);

  /** Loads the record in `languageCode` unless it is already loaded in it. */
  async load(languageCode: string, force = false): Promise<void> {
    if (!force && this.record()?.languageCode === languageCode) {
      return;
    }
    const token = this.session.token();
    if (!token) {
      this.session.signOut('expired');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    try {
      this.record.set(await this.api.getRecord(token, languageCode));
    } catch (e) {
      this.fail(e);
    } finally {
      this.loading.set(false);
    }
  }

  /** Withdraws one purpose. Resolves to the error code, or null on success. */
  async withdraw(request: WithdrawRequest): Promise<ConsentErrorCode | null> {
    const token = this.session.token();
    if (!token) {
      this.session.signOut('expired');
      return 'SESSION_EXPIRED';
    }
    try {
      const result = await this.api.withdraw(token, request);
      this.record.set(result.record);
      this.lastWithdrawal.set({ purposeCode: request.purposeCode, smsSent: result.smsSent });
      return null;
    } catch (e) {
      const code = toConsentApiError(e).code;
      if (code === 'SESSION_EXPIRED') {
        this.session.signOut('expired');
      }
      return code;
    }
  }

  clear(): void {
    this.record.set(null);
    this.error.set(null);
    this.lastWithdrawal.set(null);
  }

  private fail(e: unknown): void {
    const code = toConsentApiError(e).code;
    if (code === 'SESSION_EXPIRED') {
      this.clear();
      this.session.signOut('expired');
      return;
    }
    this.error.set(code);
  }
}
