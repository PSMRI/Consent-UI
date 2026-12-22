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
  type OtpChallenge,
  type PublicConsent,
  type ViewToken,
} from './consent.models';

/** Consent-API's envelope: { success, statusCode, message, data, error: { code }, traceId }. */
interface Envelope<T> {
  success?: boolean;
  statusCode?: number;
  data?: T;
  error?: { code?: unknown } | null;
  traceId?: string;
}

export const PUBLIC_CONSENTS_PATH = 'consent/v1/public/consents/';

/** Only Content-Type: no AMRIT login headers go to the public calls. */
const JSON_HEADERS = new HttpHeaders({ 'Content-Type': 'application/json' });

/** Calls the public Consent-API endpoints of the beneficiary portal. */
@Injectable()
export class HttpConsentApi extends ConsentApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.consentAPI.replace(/\/*$/, '/') + PUBLIC_CONSENTS_PATH;

  sendOtp(consentId: string, phone: string): Promise<OtpChallenge> {
    return this.call(
      this.http.post<Envelope<OtpChallenge>>(`${this.consent(consentId)}/otp`, { phone }, { headers: JSON_HEADERS }),
    );
  }

  verifyOtp(consentId: string, challengeId: string, otp: string): Promise<ViewToken> {
    return this.call(
      this.http.post<Envelope<ViewToken>>(
        `${this.consent(consentId)}/otp/${encodeURIComponent(challengeId)}/verify`,
        { otp },
        { headers: JSON_HEADERS },
      ),
    );
  }

  async getConsent(consentId: string, viewToken: string): Promise<PublicConsent> {
    const consent = await this.call(
      this.http.get<Envelope<PublicConsent>>(this.consent(consentId), {
        headers: new HttpHeaders({ 'X-Consent-View-Token': viewToken }),
      }),
    );
    return { ...consent, purposes: consent.purposes ?? [] };
  }

  private consent(consentId: string): string {
    return this.base + encodeURIComponent(consentId);
  }

  private async call<T>(request: Observable<Envelope<T>>): Promise<T> {
    let response: Envelope<T>;
    try {
      response = await firstValueFrom(request);
    } catch (error) {
      throw fromHttpError(error);
    }
    if (!response || response.success === false || response.data == null) {
      throw fromBody(response, response?.statusCode ?? 0);
    }
    return response.data;
  }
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

/** The message is chosen by error.code; the HTTP status only when there is none. */
function fromBody(body: unknown, status: number): ConsentApiError {
  const envelope = (body && typeof body === 'object' ? body : {}) as Envelope<unknown>;
  const traceId = typeof envelope.traceId === 'string' ? envelope.traceId : null;
  const code = envelope.error?.code;
  if (isConsentErrorCode(code)) {
    return new ConsentApiError(code, traceId);
  }
  const byStatus: Record<number, ConsentApiError['code']> = {
    400: 'VALIDATION_FAILED',
    401: 'UNAUTHENTICATED',
    404: 'NOT_FOUND',
    429: 'RATE_LIMITED',
    503: 'DEPENDENCY_UNAVAILABLE',
  };
  return new ConsentApiError(byStatus[status] ?? 'UNKNOWN', traceId);
}
