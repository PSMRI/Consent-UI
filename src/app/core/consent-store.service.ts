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

import { computed, inject, Injectable, signal } from '@angular/core';

import { ConsentApi } from './api/consent-api';
import {
  toConsentApiError,
  type ConsentErrorCode,
  type PatientConsents,
  type PurposeState,
  type WithdrawReason,
} from './api/consent.models';
import { SessionService } from './session/session.service';

/** The verified patient's consents: purposes as they stand now and every consent given. */
@Injectable({ providedIn: 'root' })
export class ConsentStore {
  private readonly api = inject(ConsentApi);
  private readonly session = inject(SessionService);

  readonly consents = signal<PatientConsents | null>(null);
  readonly loading = signal(false);
  readonly error = signal<ConsentErrorCode | null>(null);
  /** Last withdrawal, for the confirmation shown after it. */
  readonly lastWithdrawal = signal<{ purposeCode: string; name: string } | null>(null);

  /** History newest first. */
  readonly history = computed(() =>
    [...(this.consents()?.history ?? [])].sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)),
  );

  /** Which patient is loaded, so another patient's answer is dropped. */
  private loadedFor: number | null = null;

  /** Loads the verified patient's consents, unless already loaded. */
  async load(force = false): Promise<void> {
    const visit = this.visit();
    if (!visit) {
      return;
    }
    if (!force && this.loadedFor === visit.beneficiaryRegId && this.consents()) {
      return;
    }
    if (this.loadedFor !== visit.beneficiaryRegId) {
      this.consents.set(null);
    }
    this.loadedFor = visit.beneficiaryRegId;
    this.loading.set(true);
    this.error.set(null);
    try {
      const consents = await this.api.getConsents(visit.beneficiaryRegId);
      if (this.loadedFor === visit.beneficiaryRegId) {
        this.consents.set(consents);
      }
    } catch (e) {
      if (this.loadedFor === visit.beneficiaryRegId) {
        this.fail(e);
      }
    } finally {
      this.loading.set(false);
    }
  }

  purpose(code: string): PurposeState | null {
    return this.consents()?.current.find((p) => p.purposeCode === code) ?? null;
  }

  /** The purpose's name, or its code when the patient's purposes do not list it. */
  purposeName(code: string): string {
    return this.purpose(code)?.name || code;
  }

  /** Withdraws one purpose. Resolves to the error code, or null on success. */
  async withdraw(
    purposeCode: string,
    reasonCode: WithdrawReason | null,
    reasonText: string | null,
  ): Promise<ConsentErrorCode | null> {
    const visit = this.visit();
    const purpose = this.purpose(purposeCode);
    if (!visit) {
      return 'SESSION_EXPIRED';
    }
    if (!purpose) {
      return 'NOT_WITHDRAWABLE';
    }
    try {
      const consents = await this.api.withdraw(visit.beneficiaryRegId, {
        purposeCode,
        versionNo: purpose.versionNo,
        reasonCode,
        reasonText,
        consentId: visit.consentId,
        otpChallengeId: visit.challengeId,
      });
      this.consents.set({
        ...consents,
        history: consents.history.length ? consents.history : (this.consents()?.history ?? []),
      });
      this.lastWithdrawal.set({ purposeCode, name: purpose.name });
      return null;
    } catch (e) {
      const code = toConsentApiError(e).code;
      if (code === 'SESSION_EXPIRED') {
        this.clear();
        this.session.signOut('expired');
      }
      return code;
    }
  }

  clear(): void {
    this.consents.set(null);
    this.error.set(null);
    this.loadedFor = null;
    this.lastWithdrawal.set(null);
  }

  private visit() {
    const visit = this.session.current();
    if (!visit) {
      this.session.signOut('expired');
    }
    return visit;
  }

  private fail(e: unknown): void {
    const code = toConsentApiError(e).code;
    if (code === 'SESSION_EXPIRED') {
      this.clear();
      this.session.signOut('expired');
      return;
    }
    this.loadedFor = null;
    this.error.set(code);
  }
}
