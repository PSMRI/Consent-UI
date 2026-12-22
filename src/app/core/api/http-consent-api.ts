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
  type ConsentRecord,
  type SendOtpRequest,
  type SendOtpResponse,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type WithdrawRequest,
  type WithdrawResponse,
} from './consent.models';

/** The envelope every AMRIT API wraps its answer in. */
interface AmritResponse<T> {
  data: T;
  statusCode: number;
  errorMessage: string;
  status: string;
}

interface ErrorData {
  errorCode?: unknown;
  attemptsLeft?: unknown;
}

export const CONSENT_API_PATH = 'consent/public/';

@Injectable()
export class HttpConsentApi extends ConsentApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.commonAPI + CONSENT_API_PATH;

  sendOtp(request: SendOtpRequest): Promise<SendOtpResponse> {
    return this.post<SendOtpResponse>('otp/send', request);
  }

  verifyOtp(request: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return this.post<VerifyOtpResponse>('otp/verify', request);
  }

  getRecord(sessionToken: string, languageCode: string): Promise<ConsentRecord> {
    return this.call<ConsentRecord>(
      this.http.get<AmritResponse<ConsentRecord>>(this.base + 'record', {
        headers: this.auth(sessionToken),
        params: { languageCode },
      }),
    );
  }

  withdraw(sessionToken: string, request: WithdrawRequest): Promise<WithdrawResponse> {
    return this.post<WithdrawResponse>('withdraw', request, sessionToken);
  }

  private post<T>(path: string, body: unknown, sessionToken?: string): Promise<T> {
    return this.call<T>(
      this.http.post<AmritResponse<T>>(this.base + path, body, {
        headers: sessionToken ? this.auth(sessionToken) : undefined,
      }),
    );
  }

  private auth(sessionToken: string): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${sessionToken}` });
  }

  private async call<T>(request: Observable<AmritResponse<T>>): Promise<T> {
    let response: AmritResponse<T>;
    try {
      response = await firstValueFrom(request);
    } catch (error) {
      throw fromHttpError(error);
    }
    if (response?.statusCode !== 200) {
      throw fromErrorData(response?.data as ErrorData | undefined);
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
  if (error.status === 401) {
    return new ConsentApiError('SESSION_EXPIRED');
  }
  if (error.status === 429) {
    return new ConsentApiError('TOO_MANY_REQUESTS');
  }
  // A 4xx can still carry the AMRIT envelope with an errorCode.
  return fromErrorData((error.error as AmritResponse<ErrorData> | null)?.data);
}

function fromErrorData(data: ErrorData | null | undefined): ConsentApiError {
  const code = isConsentErrorCode(data?.errorCode) ? data.errorCode : 'UNKNOWN';
  const attemptsLeft = typeof data?.attemptsLeft === 'number' ? data.attemptsLeft : null;
  return new ConsentApiError(code, attemptsLeft);
}
