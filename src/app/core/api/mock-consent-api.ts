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
import {
  ConsentApiError,
  type ConsentRecord,
  type OtpChallenge,
  type PatientConsents,
  type PurposeState,
  type SendOtpRequest,
  type WithdrawRequest,
} from './consent.models';

/** The OTP the mock accepts. */
export const MOCK_OTP = '123456';
/** An OTP the mock treats as expired, to see that message. */
export const MOCK_EXPIRED_OTP = '000000';
/** A mobile number the mock rate-limits, to see that message. */
export const MOCK_RATE_LIMITED_MOBILE = '9999999999';
export const MOCK_WRONG_OTP_TRIES = 3;
/** The consent the mock's SMS link stands for: /consent/CN-2026-000123. */
export const MOCK_CONSENT_ID = 'CN-2026-000123';
/** A consent not yet linked to a registered patient, to see that message. */
export const MOCK_NOT_LINKED_CONSENT_ID = 'CN-2026-000999';
export const MOCK_BEN_REG_ID = 1001;

const DAY_MS = 24 * 60 * 60 * 1000;

interface Challenge {
  /** The refId the OTP was sent for: the Consent ID from the link. */
  consentId: string;
  verified: boolean;
  triesLeft: number;
}

/**
 * Answers every Consent-API call in the browser, with one patient and three consents.
 * Any 10-digit mobile number gets an OTP; the OTP is MOCK_OTP.
 */
@Injectable()
export class MockConsentApi extends ConsentApi {
  /** Pause before each answer, so loading states show; 0 in tests. */
  delayMs = 500;

  private readonly now = Date.now();
  private readonly current: PurposeState[] = [
    {
      purposeCode: 'TREATMENT',
      name: 'Your treatment and care records',
      isMandatory: true,
      isWithdrawable: false,
      status: 'GRANTED',
      validUntil: null,
      versionNo: 1,
    },
    {
      purposeCode: 'ABHA_LINK',
      name: 'Linking your records to your ABHA health account',
      isMandatory: false,
      isWithdrawable: true,
      status: 'GRANTED',
      validUntil: this.iso(365),
      versionNo: 2,
    },
    {
      purposeCode: 'SMS_REMINDERS',
      name: 'SMS reminders about visits and medicines',
      isMandatory: false,
      isWithdrawable: true,
      status: 'GRANTED',
      validUntil: this.iso(365),
      versionNo: 1,
    },
    {
      purposeCode: 'RESEARCH',
      name: 'Use of your data, without your name, for health research',
      isMandatory: false,
      isWithdrawable: true,
      status: 'WITHDRAWN',
      validUntil: null,
      versionNo: 3,
    },
  ];
  private readonly history: ConsentRecord[] = [
    this.consent('CN-2026-000201', -3, 'UPDATE', 'SELF', 'OTP', 'hi', 'MMU', {
      TREATMENT: 'GRANTED',
      ABHA_LINK: 'GRANTED',
      SMS_REMINDERS: 'GRANTED',
    }),
    this.consent(MOCK_CONSENT_ID, -40, 'NEW', 'SELF', 'READ_ALOUD', 'en', 'HWC', {
      TREATMENT: 'GRANTED',
      ABHA_LINK: 'GRANTED',
      RESEARCH: 'GRANTED',
      SMS_REMINDERS: 'DENIED',
    }),
    this.consent('CN-2025-004410', -420, 'NEW', 'GUARDIAN', 'WITNESSED', 'as', 'MMU', {
      TREATMENT: 'GRANTED',
      RESEARCH: 'DENIED',
    }),
  ];
  private readonly challenges = new Map<string, Challenge>();
  private nextChallenge = 1;

  async findConsent(consentId: string): Promise<ConsentRecord> {
    await this.wait();
    if (consentId === MOCK_NOT_LINKED_CONSENT_ID) {
      return { ...this.history[1], consentId, beneficiaryRegId: null };
    }
    const record = this.history.find((r) => r.consentId === consentId);
    if (!record) {
      throw new ConsentApiError('CONSENT_NOT_FOUND');
    }
    return structuredClone(record);
  }

  async sendOtp(request: SendOtpRequest): Promise<OtpChallenge> {
    await this.wait();
    if (request.phone === MOCK_RATE_LIMITED_MOBILE) {
      throw new ConsentApiError('TOO_MANY_REQUESTS');
    }
    const challengeId = `mock-challenge-${this.nextChallenge++}`;
    this.challenges.set(challengeId, {
      consentId: request.consentId,
      verified: false,
      triesLeft: MOCK_WRONG_OTP_TRIES,
    });
    return {
      challengeId,
      maskedPhone: '******' + request.phone.slice(-4),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    };
  }

  async verifyOtp(challengeId: string, otp: string): Promise<void> {
    await this.wait();
    const challenge = this.challenges.get(challengeId);
    if (!challenge || otp === MOCK_EXPIRED_OTP) {
      throw new ConsentApiError('OTP_EXPIRED');
    }
    if (challenge.triesLeft <= 0) {
      throw new ConsentApiError('TOO_MANY_ATTEMPTS');
    }
    if (otp !== MOCK_OTP) {
      challenge.triesLeft--;
      throw challenge.triesLeft > 0
        ? new ConsentApiError('OTP_INVALID', challenge.triesLeft)
        : new ConsentApiError('TOO_MANY_ATTEMPTS');
    }
    challenge.verified = true;
  }

  async getConsents(beneficiaryRegId: number): Promise<PatientConsents> {
    await this.wait();
    return this.patient(beneficiaryRegId);
  }

  async withdraw(beneficiaryRegId: number, request: WithdrawRequest): Promise<PatientConsents> {
    await this.wait();
    const challenge = this.challenges.get(request.otpChallengeId);
    const owner = this.history.find((r) => r.consentId === challenge?.consentId)?.beneficiaryRegId;
    if (!challenge?.verified || owner !== beneficiaryRegId) {
      throw new ConsentApiError('OTP_NOT_VERIFIED');
    }
    const purpose = this.current.find((p) => p.purposeCode === request.purposeCode);
    if (!purpose || !purpose.isWithdrawable) {
      throw new ConsentApiError('NOT_WITHDRAWABLE');
    }
    if (purpose.status === 'WITHDRAWN') {
      throw new ConsentApiError('ALREADY_WITHDRAWN');
    }
    if (purpose.status !== 'GRANTED') {
      throw new ConsentApiError('NOT_WITHDRAWABLE');
    }
    if (purpose.versionNo !== request.versionNo) {
      throw new ConsentApiError('VERSION_CONFLICT');
    }
    purpose.status = 'WITHDRAWN';
    purpose.versionNo++;
    purpose.validUntil = null;
    return this.patient(beneficiaryRegId);
  }

  private patient(beneficiaryRegId: number): PatientConsents {
    if (beneficiaryRegId !== MOCK_BEN_REG_ID) {
      throw new ConsentApiError('CONSENT_NOT_FOUND');
    }
    return structuredClone({ current: this.current, history: this.history });
  }

  private consent(
    consentId: string,
    days: number,
    eventType: string,
    consentingParty: string,
    mode: string,
    languageCode: string,
    serviceLine: string,
    decisions: Record<string, 'GRANTED' | 'DENIED'>,
  ): ConsentRecord {
    return {
      consentId,
      beneficiaryRegId: MOCK_BEN_REG_ID,
      eventType,
      consentingParty,
      languageCode,
      mode,
      capturedAt: this.iso(days),
      serviceLine,
      purposes: Object.entries(decisions).map(([purposeCode, status]) => ({ purposeCode, status, versionNo: 1 })),
    };
  }

  private iso(days: number): string {
    return new Date(this.now + days * DAY_MS).toISOString();
  }

  private wait(): Promise<void> {
    return this.delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, this.delayMs)) : Promise.resolve();
  }
}
