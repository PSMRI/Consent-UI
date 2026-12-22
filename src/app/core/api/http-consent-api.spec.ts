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
  const base = environment.commonAPI + CONSENT_API_PATH;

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

  it('posts the OTP request and unwraps the AMRIT envelope', async () => {
    const result = api.sendOtp({ consentId: 'CN-1', mobileNumber: '9876543210', languageCode: 'hi' });
    const req = http.expectOne(base + 'otp/send');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ consentId: 'CN-1', mobileNumber: '9876543210', languageCode: 'hi' });
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({
      statusCode: 200,
      status: 'Success',
      errorMessage: '',
      data: { otpRef: 'r', expiresInSeconds: 300, resendAfterSeconds: 30 },
    });
    expect(await result).toEqual({ otpRef: 'r', expiresInSeconds: 300, resendAfterSeconds: 30 });
  });

  it('sends the session token and language when reading the record', () => {
    void api.getRecord('tok', 'hi');
    const req = http.expectOne((r) => r.url === base + 'record');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    expect(req.request.params.get('languageCode')).toBe('hi');
    req.flush({ statusCode: 200, data: {} });
  });

  it('turns an error envelope into its error code and tries left', async () => {
    const result = failure(api.verifyOtp({ otpRef: 'r', otp: '111111' }));
    http
      .expectOne(base + 'otp/verify')
      .flush({ statusCode: 5000, errorMessage: 'x', data: { errorCode: 'OTP_INVALID', attemptsLeft: 2 } });
    const error = await result;
    expect(error.code).toBe('OTP_INVALID');
    expect(error.attemptsLeft).toBe(2);
  });

  it('treats an unknown error code as UNKNOWN', async () => {
    const result = failure(api.verifyOtp({ otpRef: 'r', otp: '1' }));
    http.expectOne(base + 'otp/verify').flush({ statusCode: 5000, data: { errorCode: 'SOMETHING_NEW' } });
    expect((await result).code).toBe('UNKNOWN');
  });

  it('maps HTTP 401, 429 and no connection', async () => {
    const expired = failure(api.getRecord('tok', 'en'));
    http.expectOne(() => true).flush(null, { status: 401, statusText: 'Unauthorized' });
    expect((await expired).code).toBe('SESSION_EXPIRED');

    const limited = failure(api.sendOtp({ consentId: 'C', mobileNumber: '9', languageCode: 'en' }));
    http.expectOne(() => true).flush(null, { status: 429, statusText: 'Too Many' });
    expect((await limited).code).toBe('TOO_MANY_REQUESTS');

    const offline = failure(api.sendOtp({ consentId: 'C', mobileNumber: '9', languageCode: 'en' }));
    http.expectOne(() => true).error(new ProgressEvent('error'), { status: 0 });
    expect((await offline).code).toBe('NETWORK');
  });
});
