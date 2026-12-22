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
import { CONSENT_API_PATH, HttpConsentApi } from './http-consent-api';

describe('HttpConsentApi', () => {
  let api: HttpConsentApi;
  let http: HttpTestingController;
  const base = environment.consentAPI.replace(/\/*$/, '/') + CONSENT_API_PATH;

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

  it('looks up a consent by its ID and unwraps the envelope', async () => {
    const result = api.findConsent('CN-2026/1');
    const req = http.expectOne(base + 'consents/CN-2026%2F1');
    expect(req.request.method).toBe('GET');
    req.flush({
      statusCode: 200,
      status: 'Success',
      errorMessage: '',
      data: { consentId: 'CN-2026/1', beneficiaryRegId: 7 },
    });
    expect((await result).beneficiaryRegId).toBe(7);
  });

  it('sends a CONSENT OTP for the Consent ID from the link, with an Idempotency-Key', async () => {
    const result = api.sendOtp({ phone: '9876543210', consentId: 'CN-1' });
    const req = http.expectOne(base + 'otp/challenges');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ purpose: 'CONSENT', phone: '9876543210', refId: 'CN-1' });
    expect(req.request.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
    req.flush({ statusCode: 201, data: { challengeId: 'c1', maskedPhone: '******3210', expiresAt: 'x' } });
    expect((await result).challengeId).toBe('c1');
  });

  it('verifies an OTP, and treats verified: false as a wrong OTP', async () => {
    const ok = api.verifyOtp('c/1', '123456');
    const req = http.expectOne(base + 'otp/challenges/c%2F1/verify');
    expect(req.request.body).toEqual({ otp: '123456' });
    req.flush({ statusCode: 200, data: { verified: true } });
    await expectAsync(ok).toBeResolved();

    const wrong = api.verifyOtp('c1', '000001');
    http.expectOne(base + 'otp/challenges/c1/verify').flush({ statusCode: 200, data: { verified: false } });
    expect((await failure(wrong)).code).toBe('OTP_INVALID');
  });

  it("gets the patient's consents, with empty lists when left out", async () => {
    const result = api.getConsents(7);
    const req = http.expectOne(base + 'principals/7/consents');
    expect(req.request.method).toBe('GET');
    req.flush({ statusCode: 200, data: { current: [{ purposeCode: 'A' }] } });
    const consents = await result;
    expect(consents.current.length).toBe(1);
    expect(consents.history).toEqual([]);
  });

  it('withdraws one purpose as the Admin-UI withdrawal does, verified by the OTP', async () => {
    const result = api.withdraw(7, {
      purposeCode: 'RESEARCH',
      versionNo: 3,
      reasonCode: 'OTHER',
      reasonText: 'moving away',
      consentId: 'CN-1',
      otpChallengeId: 'c1',
    });
    const req = http.expectOne(base + 'principals/7/withdrawals');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Idempotency-Key')).toBeTrue();
    expect(req.request.body).toEqual({
      purposeCodes: ['RESEARCH'],
      versions: { RESEARCH: 3 },
      reason: 'PATIENT_REQUEST',
      remarks: 'OTHER: moving away',
      consentId: 'CN-1',
      withdrawnBy: 'BENEFICIARY',
      verification: 'OTP',
      otpChallengeId: 'c1',
    });
    req.flush({ statusCode: 200, data: { current: [], history: [] } });
    expect((await result).current).toEqual([]);
  });

  it('maps Consent-API reason codes from either error shape', async () => {
    const a = api.verifyOtp('c1', '1');
    http
      .expectOne(base + 'otp/challenges/c1/verify')
      .flush({ error: { code: 'OTP_EXPIRED' } }, { status: 422, statusText: 'Unprocessable' });
    expect((await failure(a)).code).toBe('OTP_EXPIRED');

    const b = api.withdraw(7, {
      purposeCode: 'A',
      versionNo: 1,
      reasonCode: null,
      reasonText: null,
      consentId: 'CN-1',
      otpChallengeId: 'c1',
    });
    http
      .expectOne(base + 'principals/7/withdrawals')
      .flush({ statusCode: 422, data: { reason: 'PURPOSE_NOT_WITHDRAWABLE' } }, { status: 422, statusText: 'x' });
    expect((await failure(b)).code).toBe('NOT_WITHDRAWABLE');

    const c = api.verifyOtp('c1', '1');
    http
      .expectOne(base + 'otp/challenges/c1/verify')
      .flush({ statusCode: 400, data: { reason: 'OTP_INVALID', attemptsLeft: 2 } });
    const wrong = await failure(c);
    expect(wrong.code).toBe('OTP_INVALID');
    expect(wrong.attemptsLeft).toBe(2);
  });

  it('maps HTTP statuses when there is no reason code', async () => {
    const cases: [number, string][] = [
      [404, 'CONSENT_NOT_FOUND'],
      [401, 'SESSION_EXPIRED'],
      [409, 'VERSION_CONFLICT'],
      [429, 'TOO_MANY_REQUESTS'],
      [500, 'UNKNOWN'],
    ];
    for (const [status, code] of cases) {
      const result = api.findConsent('CN-1');
      http.expectOne(base + 'consents/CN-1').flush(null, { status, statusText: 'x' });
      expect((await failure(result)).code)
        .withContext(String(status))
        .toBe(code);
    }
    const offline = api.findConsent('CN-1');
    http.expectOne(base + 'consents/CN-1').error(new ProgressEvent('error'), { status: 0 });
    expect((await failure(offline)).code).toBe('NETWORK');
  });
  it("reads Consent-API's own envelope: success false fails, and a 401 asks to sign in", async () => {
    const refused = api.findConsent('CN-1');
    http.expectOne(base + 'consents/CN-1').flush({ success: false, statusCode: 200, data: null });
    expect((await failure(refused)).code).toBe('UNKNOWN');

    const login = api.findConsent('CN-1');
    http
      .expectOne(base + 'consents/CN-1')
      .flush(
        { success: false, statusCode: 401, message: 'Login required', data: null, error: { code: 'UNAUTHENTICATED' } },
        { status: 401, statusText: 'Unauthorized' },
      );
    expect((await failure(login)).code).toBe('SESSION_EXPIRED');
  });
});
