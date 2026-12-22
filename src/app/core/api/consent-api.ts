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

import type { ConsentRecord, OtpChallenge, PatientConsents, SendOtpRequest, WithdrawRequest } from './consent.models';

/**
 * The Consent-API calls this app makes. Provided as HttpConsentApi, or MockConsentApi
 * when environment.useMockApi is set (see app.config.ts). Every method rejects with a
 * ConsentApiError.
 */
export abstract class ConsentApi {
  /** One consent by the Consent ID in the SMS; gives the patient's beneficiaryRegId. */
  abstract findConsent(consentId: string): Promise<ConsentRecord>;
  abstract sendOtp(request: SendOtpRequest): Promise<OtpChallenge>;
  /** Resolves when the OTP is right; rejects with OTP_INVALID when it is not. */
  abstract verifyOtp(challengeId: string, otp: string): Promise<void>;
  /** The patient's purposes as they stand now and every consent they gave. */
  abstract getConsents(beneficiaryRegId: number): Promise<PatientConsents>;
  /** Withdraws one purpose; resolves to the patient's consents after it. */
  abstract withdraw(beneficiaryRegId: number, request: WithdrawRequest): Promise<PatientConsents>;
}
