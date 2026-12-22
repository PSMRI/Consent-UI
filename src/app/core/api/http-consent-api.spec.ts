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

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';

import { ConsentApiError } from './consent.models';
import { HttpConsentApi, PUBLIC_CONSENTS_PATH } from './http-consent-api';

describe('HttpConsentApi', () => {
  let api: HttpConsentApi;
  let http: HttpTestingController;
  const base = environment.consentAPI.replace(/\/*$/, '/') + PUBLIC_CONSENTS_PATH;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), HttpConsentApi],
    });
    api = TestBed.inject(HttpConsentApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function failure(promise: Promise<unknown>): Promise<ConsentApiError> {
    try {
      await promise;
    } catch (e) {
      return e as ConsentApiError;
    }
    throw new Error('expected a failure');
  }

  it('P1 posts the phone, with no login headers', async () => {
    const result = api.sendOtp('26122212345', '9876543210');
    const req = http.expectOne(base + '26122212345/otp');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ phone: '9876543210' });
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    expect(req.request.headers.has('JwtToken')).toBeFalse();
    req.flush({ success: true, statusCode: 200, data: { challengeId: 'c1', expiresInSeconds: 600 } });
    expect(await result).toEqual({ challengeId: 'c1', expiresInSeconds: 600 });
  });

  it('P2 posts the OTP as a string to the challenge', async () => {
    const result = api.verifyOtp('26122212345', 'c1', '123456');
    const req = http.expectOne(base + '26122212345/otp/c1/verify');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ otp: '123456' });
    req.flush({ success: true, statusCode: 200, data: { viewToken: 't', expiresInSeconds: 900 } });
    expect((await result).viewToken).toBe('t');
  });

  it('P3 reads the consent with the X-Consent-View-Token header', async () => {
    const result = api.getConsent('26122212345', 'tok');
    const req = http.expectOne(base + '26122212345');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Consent-View-Token')).toBe('tok');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({ success: true, statusCode: 200, data: { consentId: '26122212345', purposes: null } });
    expect((await result).purposes).toEqual([]);
  });

  it('chooses the error by error.code and keeps the traceId', async () => {
    const codes = [
      [400, 'VALIDATION_FAILED'],
      [422, 'OTP_INVALID'],
      [422, 'OTP_EXPIRED'],
      [429, 'RATE_LIMITED'],
      [401, 'UNAUTHENTICATED'],
      [404, 'NOT_FOUND'],
      [503, 'DEPENDENCY_UNAVAILABLE'],
    ] as const;
    for (const [status, code] of codes) {
      const result = api.sendOtp('26122212345', '9876543210');
      http
        .expectOne(base + '26122212345/otp')
        .flush(
          { success: false, statusCode: status, message: 'x', error: { code, details: [] }, traceId: 'tr-1' },
          { status, statusText: 'x' },
        );
      const error = await failure(result);
      expect(error.code).withContext(code).toBe(code);
      expect(error.traceId).toBe('tr-1');
    }
  });

  it('falls back to the HTTP status without a code, and reports no answer as NETWORK', async () => {
    const bare = api.getConsent('26122212345', 't');
    http.expectOne(base + '26122212345').flush(null, { status: 401, statusText: 'x' });
    expect((await failure(bare)).code).toBe('UNAUTHENTICATED');

    const odd = api.getConsent('26122212345', 't');
    http.expectOne(base + '26122212345').flush(null, { status: 500, statusText: 'x' });
    expect((await failure(odd)).code).toBe('UNKNOWN');

    const offline = api.getConsent('26122212345', 't');
    http.expectOne(base + '26122212345').error(new ProgressEvent('error'), { status: 0 });
    expect((await failure(offline)).code).toBe('NETWORK');
  });

  it('treats success: false as a failure even with HTTP 200', async () => {
    const result = api.sendOtp('26122212345', '9876543210');
    http
      .expectOne(base + '26122212345/otp')
      .flush({ success: false, statusCode: 200, error: { code: 'RATE_LIMITED' }, data: null });
    expect((await failure(result)).code).toBe('RATE_LIMITED');
  });
});
