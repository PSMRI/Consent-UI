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
  MOCK_CONSENT_ID,
  MOCK_EXPIRED_OTP,
  MOCK_MAX_ATTEMPTS,
  MOCK_OTP,
  MOCK_RATE_LIMITED_MOBILE,
  MOCK_SMS_DOWN_MOBILE,
  MOCK_SMS_PHONE,
  MockConsentApi,
} from './mock-consent-api';

describe('MockConsentApi', () => {
  let api: MockConsentApi;

  beforeEach(() => {
    api = new MockConsentApi();
    api.delayMs = 0;
  });

  async function failure(promise: Promise<unknown>): Promise<ConsentApiError> {
    try {
      await promise;
    } catch (e) {
      return e as ConsentApiError;
    }
    throw new Error('expected a failure');
  }

  it('opens the consent with the SMS number and the OTP', async () => {
    const { challengeId } = await api.sendOtp(MOCK_CONSENT_ID, MOCK_SMS_PHONE);
    const { viewToken } = await api.verifyOtp(MOCK_CONSENT_ID, challengeId, MOCK_OTP);
    const consent = await api.getConsent(MOCK_CONSENT_ID, viewToken);
    expect(consent.consentId).toBe(MOCK_CONSENT_ID);
    expect(consent.purposes.length).toBe(3);
  });

  it('answers P1 the same for another number, which then never verifies', async () => {
    const other = await api.sendOtp(MOCK_CONSENT_ID, '9123456789');
    expect(other.expiresInSeconds).toBe(600);
    expect((await failure(api.verifyOtp(MOCK_CONSENT_ID, other.challengeId, MOCK_OTP))).code).toBe('OTP_INVALID');
  });

  it('locks a challenge after 5 wrong codes', async () => {
    const { challengeId } = await api.sendOtp(MOCK_CONSENT_ID, MOCK_SMS_PHONE);
    for (let i = 1; i < MOCK_MAX_ATTEMPTS; i++) {
      expect((await failure(api.verifyOtp(MOCK_CONSENT_ID, challengeId, '111111'))).code).toBe('OTP_INVALID');
    }
    expect((await failure(api.verifyOtp(MOCK_CONSENT_ID, challengeId, '111111'))).code).toBe('RATE_LIMITED');
    expect((await failure(api.verifyOtp(MOCK_CONSENT_ID, challengeId, MOCK_OTP))).code).toBe('RATE_LIMITED');
  });

  it('has demo values for expired OTPs, rate limits and the SMS service being down', async () => {
    const { challengeId } = await api.sendOtp(MOCK_CONSENT_ID, MOCK_SMS_PHONE);
    expect((await failure(api.verifyOtp(MOCK_CONSENT_ID, challengeId, MOCK_EXPIRED_OTP))).code).toBe('OTP_EXPIRED');
    expect((await failure(api.sendOtp(MOCK_CONSENT_ID, MOCK_RATE_LIMITED_MOBILE))).code).toBe('RATE_LIMITED');
    expect((await failure(api.sendOtp(MOCK_CONSENT_ID, MOCK_SMS_DOWN_MOBILE))).code).toBe('DEPENDENCY_UNAVAILABLE');
  });

  it('refuses P3 without a valid token, or after the tokens expire', async () => {
    expect((await failure(api.getConsent(MOCK_CONSENT_ID, 'nope'))).code).toBe('UNAUTHENTICATED');
    const { challengeId } = await api.sendOtp(MOCK_CONSENT_ID, MOCK_SMS_PHONE);
    const { viewToken } = await api.verifyOtp(MOCK_CONSENT_ID, challengeId, MOCK_OTP);
    api.expireTokens();
    expect((await failure(api.getConsent(MOCK_CONSENT_ID, viewToken))).code).toBe('UNAUTHENTICATED');
  });
});
