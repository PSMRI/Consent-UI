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

import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, type Observable } from 'rxjs';

import { environment } from '@env/environment';

import { ConsentApi } from './consent-api';
import {
  ConsentApiError,
  isConsentErrorCode,
  type ConsentErrorCode,
  type ConsentRecord,
  type OtpChallenge,
  type PatientConsents,
  type SendOtpRequest,
  type WithdrawRequest,
} from './consent.models';

/** The envelope Consent-API wraps its answer in: { success, statusCode, message, data, error }. */
interface AmritResponse<T> {
  data: T;
  statusCode: number;
  success?: boolean;
  message?: string;
  error?: { code?: string } | null;
}

export const CONSENT_API_PATH = 'consent/v1/';

/** Consent-API reason codes, and the code this app shows for each. */
const REASONS: Record<string, ConsentErrorCode> = {
  OTP_MISMATCH: 'OTP_INVALID',
  OTP_WRONG: 'OTP_INVALID',
  OTP_ATTEMPTS_EXCEEDED: 'TOO_MANY_ATTEMPTS',
  OTP_LOCKED: 'TOO_MANY_ATTEMPTS',
  RATE_LIMITED: 'TOO_MANY_REQUESTS',
  PRINCIPAL_NOT_FOUND: 'CONSENT_NOT_FOUND',
  BENEFICIARY_NOT_FOUND: 'CONSENT_NOT_FOUND',
  PURPOSE_NOT_WITHDRAWABLE: 'NOT_WITHDRAWABLE',
  STALE_VERSION: 'VERSION_CONFLICT',
};

/** A new UUID for the Idempotency-Key header; randomUUID needs HTTPS or localhost. */
export function newIdempotencyKey(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * Calls Consent-API: the endpoints the Admin-UI consent withdrawal screen and MMU's
 * consent dialog use.
 */
@Injectable()
export class HttpConsentApi extends ConsentApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.consentAPI.replace(/\/*$/, '/') + CONSENT_API_PATH;

  findConsent(consentId: string): Promise<ConsentRecord> {
    return this.call(
      this.http.get<AmritResponse<ConsentRecord>>(this.base + `consents/${encodeURIComponent(consentId)}`),
    );
  }

  sendOtp(request: SendOtpRequest): Promise<OtpChallenge> {
    return this.call(
      this.http.post<AmritResponse<OtpChallenge>>(
        this.base + 'otp/challenges',
        { purpose: 'CONSENT', phone: request.phone, refId: request.consentId },
        { headers: keyHeader() },
      ),
    );
  }

  async verifyOtp(challengeId: string, otp: string): Promise<void> {
    const result = await this.call(
      this.http.post<AmritResponse<{ verified: boolean }>>(
        this.base + `otp/challenges/${encodeURIComponent(challengeId)}/verify`,
        { otp },
      ),
    );
    if (!result?.verified) {
      throw new ConsentApiError('OTP_INVALID');
    }
  }

  getConsents(beneficiaryRegId: number): Promise<PatientConsents> {
    return this.call(
      this.http.get<AmritResponse<PatientConsents>>(this.base + `principals/${beneficiaryRegId}/consents`),
    ).then(normalize);
  }

  withdraw(beneficiaryRegId: number, request: WithdrawRequest): Promise<PatientConsents> {
    const remarks = [request.reasonCode, request.reasonText].filter(Boolean).join(': ');
    return this.call(
      this.http.post<AmritResponse<PatientConsents>>(
        this.base + `principals/${beneficiaryRegId}/withdrawals`,
        {
          purposeCodes: [request.purposeCode],
          versions: { [request.purposeCode]: request.versionNo },
          reason: 'PATIENT_REQUEST',
          remarks,
          consentId: request.consentId,
          withdrawnBy: 'BENEFICIARY',
          verification: 'OTP',
          otpChallengeId: request.otpChallengeId,
        },
        { headers: keyHeader() },
      ),
    ).then(normalize);
  }

  private async call<T>(request: Observable<AmritResponse<T>>): Promise<T> {
    let response: AmritResponse<T>;
    try {
      response = await firstValueFrom(request);
    } catch (error) {
      throw fromHttpError(error);
    }
    // Creating calls (OTP, withdrawal) may answer 201.
    if (!response || response.success === false || response.statusCode < 200 || response.statusCode > 299) {
      throw fromBody(response, response?.statusCode ?? 0);
    }
    return response.data;
  }
}

function keyHeader(): HttpHeaders {
  return new HttpHeaders({ 'Idempotency-Key': newIdempotencyKey() });
}

function normalize(data: PatientConsents): PatientConsents {
  return { ...data, current: data?.current ?? [], history: data?.history ?? [] };
}

function fromHttpError(error: unknown): ConsentApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return new ConsentApiError('UNKNOWN');
  }
  if (error.status === 0) {
    return new ConsentApiError('NETWORK');
  }
  return fromBody(error.error, error.status);
}

/** Consent-API sends { error: { code } }; the AMRIT envelope sends { data: { reason } }. */
function fromBody(body: unknown, status: number): ConsentApiError {
  const b = (body ?? {}) as {
    error?: { code?: unknown; attemptsLeft?: unknown };
    data?: { reason?: unknown; errorCode?: unknown; attemptsLeft?: unknown };
  };
  const reason = b.error?.code ?? b.data?.reason ?? b.data?.errorCode;
  const attempts = b.data?.attemptsLeft ?? b.error?.attemptsLeft;
  const attemptsLeft = typeof attempts === 'number' ? attempts : null;
  if (typeof reason === 'string') {
    const code = REASONS[reason] ?? (isConsentErrorCode(reason) ? reason : null);
    if (code) {
      return new ConsentApiError(code, attemptsLeft);
    }
  }
  switch (status) {
    case 401:
    case 403:
      return new ConsentApiError('SESSION_EXPIRED');
    case 404:
      return new ConsentApiError('CONSENT_NOT_FOUND');
    case 409:
      return new ConsentApiError('VERSION_CONFLICT');
    case 429:
      return new ConsentApiError('TOO_MANY_REQUESTS');
    default:
      return new ConsentApiError('UNKNOWN', attemptsLeft);
  }
}
