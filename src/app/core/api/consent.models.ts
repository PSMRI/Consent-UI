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

// Shapes of the Consent-API endpoints this app calls: the same ones MMU (Common-UI
// src/consent/core) and the Admin-UI consent withdrawal screen use.

export type PurposeStatus = 'GRANTED' | 'DENIED' | 'WITHDRAWN' | 'EXPIRED' | 'RECONSENT_REQUIRED' | 'SUPERSEDED';

/** SELF, or GUARDIAN when a parent or guardian consented on the patient's behalf. */
export type ConsentingParty = 'SELF' | 'GUARDIAN';

/** A purpose as it stands now (Consent-API PurposeState). */
export interface PurposeState {
  purposeCode: string;
  name: string;
  isMandatory: boolean;
  /** False when the law requires the purpose: it cannot be withdrawn. */
  isWithdrawable: boolean;
  status: PurposeStatus;
  /** ISO date-time; null when the purpose does not lapse. */
  validUntil: string | null;
  /** Sent back on withdrawal, so a change made meanwhile is refused. */
  versionNo: number;
}

/** What was decided for one purpose in one consent. */
export interface PurposeResult {
  purposeCode: string;
  status: PurposeStatus;
  versionNo?: number;
}

/** One consent event (Consent-API ConsentRecord): GET consent/v1/consents/{consentId}, or one history row. */
export interface ConsentRecord {
  consentId: string;
  /** Null while the consent is not linked to a registered patient. */
  beneficiaryRegId: number | null;
  /** NEW, UPDATE or RENEWAL. */
  eventType: string;
  consentingParty: ConsentingParty | string;
  languageCode: string;
  /** How consent was taken: SELF_READ, READ_ALOUD, WITNESSED, SIGNATURE_PHOTO, OTP, … */
  mode: string;
  /** ISO date-time the consent was taken. */
  capturedAt: string;
  serviceLine: string | null;
  purposes: PurposeResult[];
}

/** A patient's consents: GET consent/v1/principals/{benRegId}/consents. */
export interface PatientConsents {
  /** Each purpose as it stands now. */
  current: PurposeState[];
  /** Every consent event. */
  history: ConsentRecord[];
  /** Withdraw only: granted purposes kept because the law requires them. */
  notWithdrawn?: string[];
}

/** Body of POST consent/v1/otp/challenges, as this app fills it. */
export interface SendOtpRequest {
  /** 10-digit mobile number. */
  phone: string;
  /** The Consent ID from the SMS link (sent as refId); the consent is looked up after the OTP. */
  consentId: string;
}

export interface OtpChallenge {
  challengeId: string;
  /** e.g. "******3210". */
  maskedPhone: string;
  /** ISO date-time. */
  expiresAt: string;
}

export const WITHDRAW_REASONS = ['NO_LONGER_WANT', 'PRIVACY_CONCERN', 'NOT_EXPLAINED', 'OTHER'] as const;
export type WithdrawReason = (typeof WITHDRAW_REASONS)[number];

/** One purpose to withdraw; HttpConsentApi turns it into the Consent-API withdrawal body. */
export interface WithdrawRequest {
  purposeCode: string;
  /** PurposeState.versionNo as shown. */
  versionNo: number;
  reasonCode: WithdrawReason | null;
  reasonText: string | null;
  /** The Consent ID from the SMS. */
  consentId: string;
  /** The verified OTP challenge of this visit. */
  otpChallengeId: string;
}

/** Shown on the Help page. */
export interface ConsentGrievance {
  officerName: string;
  phone: string;
  email: string;
  address: string;
  officeHours: string;
}

export const CONSENT_ERROR_CODES = [
  'OTP_INVALID',
  'OTP_EXPIRED',
  'OTP_NOT_VERIFIED',
  'TOO_MANY_ATTEMPTS',
  'TOO_MANY_REQUESTS',
  'SESSION_EXPIRED',
  'NOT_WITHDRAWABLE',
  'ALREADY_WITHDRAWN',
  'VERSION_CONFLICT',
  'LINK_INVALID',
  'CONSENT_NOT_FOUND',
  'NOT_LINKED',
  'NETWORK',
  'UNKNOWN',
] as const;
export type ConsentErrorCode = (typeof CONSENT_ERROR_CODES)[number];

export class ConsentApiError extends Error {
  constructor(
    readonly code: ConsentErrorCode,
    /** For OTP_INVALID: wrong tries left before the OTP is locked, when the server says. */
    readonly attemptsLeft: number | null = null,
  ) {
    super(code);
    this.name = 'ConsentApiError';
  }
}

export function isConsentErrorCode(value: unknown): value is ConsentErrorCode {
  return typeof value === 'string' && (CONSENT_ERROR_CODES as readonly string[]).includes(value);
}

export function toConsentApiError(error: unknown): ConsentApiError {
  return error instanceof ConsentApiError ? error : new ConsentApiError('UNKNOWN');
}
