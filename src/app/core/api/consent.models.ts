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

/**
 * Shapes of the public consent API. The backend contract these follow is in
 * docs/api-contract.md; field names match the Admin-UI consent configuration
 * (purposes, message sections, grievance contact) so one record reads the same
 * in both apps.
 */

export type PurposeStatus = 'ACTIVE' | 'WITHDRAWN' | 'EXPIRED';

/** One thing the beneficiary agreed to, as configured in Admin-UI > Consent Purposes. */
export interface ConsentPurpose {
  purposeCode: string;
  name: string;
  description: string;
  legalBasis: string;
  isMandatory: boolean;
  /** Only purposes with this set can be withdrawn from this app. */
  isWithdrawable: boolean;
  status: PurposeStatus;
  /** ISO date-time; null when the purpose does not lapse. */
  validUntil: string | null;
  /** ISO date-time; set when status is WITHDRAWN. */
  withdrawnAt: string | null;
}

/** Who to contact with questions or complaints (Admin-UI > Consent Message > Grievance contact). */
export interface ConsentGrievance {
  officerName: string;
  phone: string;
  email: string;
  address: string;
  officeHours: string;
}

/** The published consent message the beneficiary was shown, in the requested language. */
export interface ConsentMessage {
  body: string;
  dataItems: string;
  retention: string;
  recipients: string;
  withdrawalInfo: string;
  /** Recorded reading of the message; null when there is none. */
  audioUrl: string | null;
}

export type ConsentGivenBy = 'SELF' | 'REPRESENTATIVE';

export interface ConsentRecord {
  consentId: string;
  /** Masked by the server, e.g. "R*** K***". Never the full name. */
  beneficiaryName: string;
  /** Masked by the server, e.g. "******3210". */
  mobileMasked: string;
  facilityName: string;
  projectName: string;
  /** ISO date-time the consent was taken. */
  givenAt: string;
  givenBy: ConsentGivenBy;
  representativeName: string | null;
  representativeRelation: string | null;
  /** Language the message and purpose texts are in. */
  languageCode: string;
  message: ConsentMessage;
  purposes: ConsentPurpose[];
  grievance: ConsentGrievance;
}

export interface SendOtpRequest {
  consentId: string;
  mobileNumber: string;
  /** Language of the OTP SMS. */
  languageCode: string;
}

/**
 * The server answers the same way whether or not the details match, so this
 * page cannot be used to find out which Consent IDs or numbers exist.
 */
export interface SendOtpResponse {
  otpRef: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
}

export interface VerifyOtpRequest {
  otpRef: string;
  otp: string;
}

export interface VerifyOtpResponse {
  sessionToken: string;
  expiresInSeconds: number;
}

export const WITHDRAW_REASONS = ['NO_LONGER_WANT', 'PRIVACY_CONCERN', 'NOT_EXPLAINED', 'OTHER'] as const;
export type WithdrawReason = (typeof WITHDRAW_REASONS)[number];

export interface WithdrawRequest {
  purposeCode: string;
  reasonCode: WithdrawReason | null;
  reasonText: string | null;
  /** Language of the confirmation SMS. */
  languageCode: string;
}

export interface WithdrawResponse {
  record: ConsentRecord;
  /** False when the confirmation SMS could not be sent; the withdrawal still stands. */
  smsSent: boolean;
}

export const CONSENT_ERROR_CODES = [
  'OTP_INVALID',
  'OTP_EXPIRED',
  'TOO_MANY_ATTEMPTS',
  'TOO_MANY_REQUESTS',
  'SESSION_EXPIRED',
  'NOT_WITHDRAWABLE',
  'ALREADY_WITHDRAWN',
  'NETWORK',
  'UNKNOWN',
] as const;
export type ConsentErrorCode = (typeof CONSENT_ERROR_CODES)[number];

export class ConsentApiError extends Error {
  constructor(
    readonly code: ConsentErrorCode,
    /** For OTP_INVALID: wrong tries left before the OTP is locked. */
    readonly attemptsLeft: number | null = null,
  ) {
    super(code);
    this.name = 'ConsentApiError';
  }
}

export function isConsentErrorCode(value: unknown): value is ConsentErrorCode {
  return typeof value === 'string' && (CONSENT_ERROR_CODES as readonly string[]).includes(value);
}

/** Any thrown value as a ConsentApiError, so pages handle one error type. */
export function toConsentApiError(error: unknown): ConsentApiError {
  return error instanceof ConsentApiError ? error : new ConsentApiError('UNKNOWN');
}
