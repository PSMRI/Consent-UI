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
  MOCK_BEN_REG_ID,
  MOCK_CONSENT_ID,
  MOCK_EXPIRED_OTP,
  MOCK_NOT_LINKED_CONSENT_ID,
  MOCK_OTP,
  MOCK_RATE_LIMITED_MOBILE,
  MOCK_WRONG_OTP_TRIES,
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

  async function verified(): Promise<string> {
    const { challengeId } = await api.sendOtp({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    await api.verifyOtp(challengeId, MOCK_OTP);
    return challengeId;
  }

  it('finds the SMS consent with its patient, and not unknown ones', async () => {
    expect((await api.findConsent(MOCK_CONSENT_ID)).beneficiaryRegId).toBe(MOCK_BEN_REG_ID);
    expect((await api.findConsent(MOCK_NOT_LINKED_CONSENT_ID)).beneficiaryRegId).toBeNull();
    expect((await failure(api.findConsent('CN-0000'))).code).toBe('CONSENT_NOT_FOUND');
  });

  it('sends an OTP to a masked number, and rate-limits the demo number', async () => {
    const challenge = await api.sendOtp({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    expect(challenge.maskedPhone).toBe('******3210');
    expect(challenge.challengeId).toBeTruthy();
    const limited = await failure(api.sendOtp({ phone: MOCK_RATE_LIMITED_MOBILE, consentId: MOCK_CONSENT_ID }));
    expect(limited.code).toBe('TOO_MANY_REQUESTS');
  });

  it('counts down wrong OTPs, then locks', async () => {
    const { challengeId } = await api.sendOtp({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    const first = await failure(api.verifyOtp(challengeId, '111111'));
    expect(first.code).toBe('OTP_INVALID');
    expect(first.attemptsLeft).toBe(MOCK_WRONG_OTP_TRIES - 1);
    for (let i = 1; i < MOCK_WRONG_OTP_TRIES - 1; i++) {
      await failure(api.verifyOtp(challengeId, '111111'));
    }
    expect((await failure(api.verifyOtp(challengeId, '111111'))).code).toBe('TOO_MANY_ATTEMPTS');
    expect((await failure(api.verifyOtp(challengeId, MOCK_OTP))).code).toBe('TOO_MANY_ATTEMPTS');
  });

  it('treats the demo expired OTP and an unknown challenge as expired', async () => {
    const { challengeId } = await api.sendOtp({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    expect((await failure(api.verifyOtp(challengeId, MOCK_EXPIRED_OTP))).code).toBe('OTP_EXPIRED');
    expect((await failure(api.verifyOtp('nope', MOCK_OTP))).code).toBe('OTP_EXPIRED');
  });

  it("gives the patient's purposes and three consents", async () => {
    const consents = await api.getConsents(MOCK_BEN_REG_ID);
    expect(consents.current.map((p) => p.purposeCode)).toEqual(['TREATMENT', 'ABHA_LINK', 'SMS_REMINDERS', 'RESEARCH']);
    expect(consents.history.map((r) => r.consentId)).toContain(MOCK_CONSENT_ID);
    expect(consents.history.length).toBe(3);
    expect((await failure(api.getConsents(5))).code).toBe('CONSENT_NOT_FOUND');
  });

  it('withdraws a purpose with a verified OTP and the shown version', async () => {
    const otpChallengeId = await verified();
    const request = {
      purposeCode: 'ABHA_LINK',
      versionNo: 2,
      reasonCode: null,
      reasonText: null,
      consentId: MOCK_CONSENT_ID,
      otpChallengeId,
    };
    const after = await api.withdraw(MOCK_BEN_REG_ID, request);
    expect(after.current.find((p) => p.purposeCode === 'ABHA_LINK')?.status).toBe('WITHDRAWN');
    expect((await failure(api.withdraw(MOCK_BEN_REG_ID, { ...request, versionNo: 3 }))).code).toBe('ALREADY_WITHDRAWN');
  });

  it('refuses withdrawals without a verified OTP, of required purposes, or of a changed version', async () => {
    const base = { reasonCode: null, reasonText: null, consentId: MOCK_CONSENT_ID };
    const unverified = await api.sendOtp({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    expect(
      (
        await failure(
          api.withdraw(MOCK_BEN_REG_ID, {
            ...base,
            purposeCode: 'SMS_REMINDERS',
            versionNo: 1,
            otpChallengeId: unverified.challengeId,
          }),
        )
      ).code,
    ).toBe('OTP_NOT_VERIFIED');
    const otpChallengeId = await verified();
    expect(
      (
        await failure(
          api.withdraw(MOCK_BEN_REG_ID, { ...base, purposeCode: 'TREATMENT', versionNo: 1, otpChallengeId }),
        )
      ).code,
    ).toBe('NOT_WITHDRAWABLE');
    expect(
      (
        await failure(
          api.withdraw(MOCK_BEN_REG_ID, { ...base, purposeCode: 'SMS_REMINDERS', versionNo: 9, otpChallengeId }),
        )
      ).code,
    ).toBe('VERSION_CONFLICT');
  });
});
