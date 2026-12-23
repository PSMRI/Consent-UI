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

import { Injectable } from '@angular/core';

import { ConsentApi } from './consent-api';
import { ConsentApiError, type OtpChallenge, type PublicConsent, type ViewToken } from './consent.models';

/** The consent the mock's SMS link stands for: /consent/?26122212345. */
export const MOCK_CONSENT_ID = '26122212345';
/** An older consent (UUID ID, imported from paper, notice no longer stored). */
export const MOCK_LEGACY_CONSENT_ID = '3f2b9c1e-7d4a-4c2e-9b1a-0e5d6f7a8b9c';
/** The number the consent SMS went to. Any other number "gets" an OTP that never verifies. */
/** A made-up name; the legacy mock consent has none, to show the fallback heading. */
export const MOCK_BENEFICIARY_NAME = 'Asha Devi';
export const MOCK_SMS_PHONE = '9876543210';
/** The OTP the mock accepts. */
export const MOCK_OTP = '123456';
/** An OTP the mock treats as expired, to see that message. */
export const MOCK_EXPIRED_OTP = '000000';
/** A number the mock rate-limits, to see that message. */
export const MOCK_RATE_LIMITED_MOBILE = '9999999999';
/** A number for which the mock's SMS service is down. */
export const MOCK_SMS_DOWN_MOBILE = '9000000000';
/** Wrong codes before a challenge is locked (429), as on the server. */
export const MOCK_MAX_ATTEMPTS = 5;

interface Challenge {
  consentId: string;
  /** False when the number did not match: every code is then refused. */
  matched: boolean;
  wrongTries: number;
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

const NOTICE = {
  versionNo: 8,
  publishedAt: '2026-12-10T09:00:00Z',
  languageName: 'Hindi',
  body: 'We collect your health details to give you care at the Mobile Medical Unit.\nYou can ask us what we hold about you at any time.',
  dataItems: 'Name, age, mobile number\nVisit details, test results and medicines',
  recipients: 'Doctors and health workers of this programme\nThe district health office, for reports',
  retention: 'As long as you get care here, and 3 years after your last visit.',
  withdrawalInfo: 'Ask staff at any visit, or call the grievance officer.',
  grievanceInfo: 'Grievance Officer, PSMRI. Call the number on your card.',
};

/** Answers the three public calls in the browser, with two consents. No backend needed. */
@Injectable()
export class MockConsentApi extends ConsentApi {
  /** Pause before each answer, so loading states show; 0 in tests. */
  delayMs = 500;

  private readonly consents: Record<string, PublicConsent> = {
    [MOCK_CONSENT_ID]: {
      consentId: MOCK_CONSENT_ID,
      eventType: 'NEW',
      consentingParty: 'SELF',
      mode: 'SELF_READ',
      languageCode: 'hi',
      capturedAt: daysAgo(3),
      serviceLine: 'MMU',
      projectId: 3,
      notice: NOTICE,
      purposes: [
        {
          purposeCode: 'P-REG',
          name: 'Registration',
          description: 'To register you and keep your health record.',
          isMandatory: true,
          decision: 'GRANT',
          status: 'GRANTED',
          current: true,
          validUntil: null,
        },
        {
          purposeCode: 'P-SMS',
          name: 'SMS reminders',
          description: 'To remind you of visits and medicines by SMS.',
          isMandatory: false,
          decision: 'GRANT',
          status: 'WITHDRAWN',
          current: false,
          validUntil: null,
        },
        {
          purposeCode: 'P-RES',
          name: 'Research',
          description: 'To use your data, without your name, for health research.',
          isMandatory: false,
          decision: 'DENY',
          status: 'DENIED',
          current: true,
          validUntil: '2027-12-31T00:00:00Z',
        },
      ],
      withdrawalReason: null,
      smsPhone: '******3210',
      beneficiaryName: MOCK_BENEFICIARY_NAME,
    },
    [MOCK_LEGACY_CONSENT_ID]: {
      consentId: MOCK_LEGACY_CONSENT_ID,
      eventType: 'LEGACY',
      consentingParty: 'GUARDIAN',
      mode: 'PAPER',
      languageCode: 'as',
      capturedAt: daysAgo(420),
      serviceLine: 'HWC',
      projectId: 5,
      notice: null,
      purposes: [
        {
          purposeCode: 'P-REG',
          name: 'Registration',
          description: null,
          isMandatory: true,
          decision: 'GRANT',
          status: 'SUPERSEDED',
          current: false,
          validUntil: null,
        },
      ],
      withdrawalReason: null,
      smsPhone: '******3210',
      beneficiaryName: null,
    },
  };

  private readonly challenges = new Map<string, Challenge>();
  private readonly tokens = new Map<string, string>();
  private next = 1;

  async sendOtp(consentId: string, phone: string): Promise<OtpChallenge> {
    await this.wait();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new ConsentApiError('VALIDATION_FAILED', 'mock-trace');
    }
    if (phone === MOCK_RATE_LIMITED_MOBILE) {
      throw new ConsentApiError('RATE_LIMITED', 'mock-trace');
    }
    if (phone === MOCK_SMS_DOWN_MOBILE) {
      throw new ConsentApiError('DEPENDENCY_UNAVAILABLE', 'mock-trace');
    }
    const challengeId = `mock-challenge-${this.next++}`;
    // Same answer whether or not the number matched: only a match can ever verify.
    this.challenges.set(challengeId, {
      consentId,
      matched: !!this.consents[consentId] && phone === MOCK_SMS_PHONE,
      wrongTries: 0,
    });
    return { challengeId, expiresInSeconds: 600 };
  }

  async verifyOtp(consentId: string, challengeId: string, otp: string): Promise<ViewToken> {
    await this.wait();
    if (!/^\d{6}$/.test(otp)) {
      throw new ConsentApiError('VALIDATION_FAILED');
    }
    const challenge = this.challenges.get(challengeId);
    if (!challenge || challenge.consentId !== consentId || otp === MOCK_EXPIRED_OTP) {
      throw new ConsentApiError('OTP_EXPIRED');
    }
    if (challenge.wrongTries >= MOCK_MAX_ATTEMPTS) {
      throw new ConsentApiError('RATE_LIMITED');
    }
    if (!challenge.matched || otp !== MOCK_OTP) {
      challenge.wrongTries++;
      throw new ConsentApiError(challenge.wrongTries >= MOCK_MAX_ATTEMPTS ? 'RATE_LIMITED' : 'OTP_INVALID');
    }
    this.challenges.delete(challengeId);
    const viewToken = `mock-token-${this.next++}`;
    this.tokens.set(viewToken, consentId);
    return { viewToken, expiresInSeconds: 900 };
  }

  async getConsent(consentId: string, viewToken: string): Promise<PublicConsent> {
    await this.wait();
    if (this.tokens.get(viewToken) !== consentId) {
      throw new ConsentApiError('UNAUTHENTICATED');
    }
    const consent = this.consents[consentId];
    if (!consent) {
      throw new ConsentApiError('NOT_FOUND');
    }
    return structuredClone(consent);
  }

  /** Ends every view token, as the server does after 15 minutes. For demos and tests. */
  expireTokens(): void {
    this.tokens.clear();
  }

  private wait(): Promise<void> {
    return this.delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, this.delayMs)) : Promise.resolve();
  }
}
