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

import type { OtpChallenge, PublicConsent, ViewToken } from './consent.models';

/** The beneficiary portal's three public Consent-API calls. Failures throw ConsentApiError. */
export abstract class ConsentApi {
  /** P1: sends an OTP, but only if the phone is the one the consent SMS went to. */
  abstract sendOtp(consentId: string, phone: string): Promise<OtpChallenge>;
  /** P2: checks the OTP and gives a view token for this consent. */
  abstract verifyOtp(consentId: string, challengeId: string, otp: string): Promise<ViewToken>;
  /** P3: the consent, read with the view token. */
  abstract getConsent(consentId: string, viewToken: string): Promise<PublicConsent>;
}
