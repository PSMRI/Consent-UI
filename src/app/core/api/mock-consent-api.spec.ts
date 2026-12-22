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

import { ConsentApiError } from './consent.models';
import {
  MOCK_EXPIRED_OTP,
  MOCK_OTP,
  MOCK_RATE_LIMITED_ID,
  MOCK_WRONG_OTP_TRIES,
  MockConsentApi,
} from './mock-consent-api';

describe('MockConsentApi', () => {
  let api: MockConsentApi;

  beforeEach(() => {
    api = new MockConsentApi();
    api.delayMs = 0;
  });

  async function code(promise: Promise<unknown>): Promise<string> {
    try {
      await promise;
      return 'OK';
    } catch (e) {
      return (e as ConsentApiError).code;
    }
  }

  async function signIn(): Promise<string> {
    const { otpRef } = await api.sendOtp({ consentId: 'cn-9', mobileNumber: '9876543210', languageCode: 'en' });
    return (await api.verifyOtp({ otpRef, otp: MOCK_OTP })).sessionToken;
  }

  it('signs in with the mock OTP and returns the record under the given Consent ID', async () => {
    const token = await signIn();
    const record = await api.getRecord(token, 'en');
    expect(record.consentId).toBe('CN-9');
    expect(record.purposes.length).toBeGreaterThan(0);
  });

  it('counts wrong OTPs down, then locks', async () => {
    const { otpRef } = await api.sendOtp({ consentId: 'CN-9', mobileNumber: '9876543210', languageCode: 'en' });
    for (let left = MOCK_WRONG_OTP_TRIES - 1; left > 0; left--) {
      await expectAsync(api.verifyOtp({ otpRef, otp: '111111' })).toBeRejectedWith(
        new ConsentApiError('OTP_INVALID', left),
      );
    }
    expect(await code(api.verifyOtp({ otpRef, otp: '111111' }))).toBe('TOO_MANY_ATTEMPTS');
    expect(await code(api.verifyOtp({ otpRef, otp: MOCK_OTP }))).toBe('TOO_MANY_ATTEMPTS');
  });

  it('can show the expired and rate-limited errors', async () => {
    expect(await code(api.verifyOtp({ otpRef: 'r', otp: MOCK_EXPIRED_OTP }))).toBe('OTP_EXPIRED');
    expect(
      await code(api.sendOtp({ consentId: MOCK_RATE_LIMITED_ID, mobileNumber: '9876543210', languageCode: 'en' })),
    ).toBe('TOO_MANY_REQUESTS');
  });

  it('withdraws a withdrawable purpose once, and refuses a required one', async () => {
    const token = await signIn();
    const request = { purposeCode: 'FOLLOW_UP', reasonCode: null, reasonText: null, languageCode: 'en' };
    const result = await api.withdraw(token, request);
    const followUp = result.record.purposes.find((p) => p.purposeCode === 'FOLLOW_UP');
    expect(followUp?.status).toBe('WITHDRAWN');
    expect(followUp?.withdrawnAt).toBeTruthy();
    expect(await code(api.withdraw(token, request))).toBe('ALREADY_WITHDRAWN');
    expect(await code(api.withdraw(token, { ...request, purposeCode: 'TREATMENT' }))).toBe('NOT_WITHDRAWABLE');
  });

  it('rejects a bad session token', async () => {
    expect(await code(api.getRecord('nope', 'en'))).toBe('SESSION_EXPIRED');
  });
});
