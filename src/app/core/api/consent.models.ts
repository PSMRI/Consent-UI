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

// The three public Consent-API calls of the beneficiary portal (no AMRIT login):
// P1 POST consent/v1/public/consents/{consentId}/otp                        -> OtpChallenge
// P2 POST consent/v1/public/consents/{consentId}/otp/{challengeId}/verify   -> ViewToken
// P3 GET  consent/v1/public/consents/{consentId}  (X-Consent-View-Token)     -> PublicConsent

/** P1: the OTP challenge. The same answer whether or not the number matched. */
export interface OtpChallenge {
  challengeId: string;
  expiresInSeconds: number;
}

/** P2: opens only this consent, for expiresInSeconds (15 minutes). */
export interface ViewToken {
  viewToken: string;
  expiresInSeconds: number;
}

export type EventType = 'NEW' | 'UPDATE' | 'RENEWAL' | 'WITHDRAWAL' | 'LEGACY';
export type ConsentingParty = 'SELF' | 'GUARDIAN';
export type Decision = 'GRANT' | 'DENY';
export type PurposeStatus = 'GRANTED' | 'DENIED' | 'WITHDRAWN' | 'EXPIRED' | 'RECONSENT_REQUIRED' | 'SUPERSEDED';

/** The notice text the beneficiary agreed to, in the language it was shown in. Plain text. */
export interface ConsentNotice {
  versionNo: number;
  publishedAt: string | null;
  languageName: string | null;
  body: string | null;
  dataItems: string | null;
  recipients: string | null;
  retention: string | null;
  withdrawalInfo: string | null;
  grievanceInfo: string | null;
}

export interface ConsentPurpose {
  purposeCode: string;
  name: string;
  description: string | null;
  isMandatory: boolean;
  /** What they chose in this consent. */
  decision: Decision;
  /** The state today. */
  status: PurposeStatus;
  /** False once a later consent replaced this one. */
  current: boolean;
  validUntil: string | null;
}

/** P3: one consent, as given. */
export interface PublicConsent {
  consentId: string;
  eventType: EventType | string;
  consentingParty: ConsentingParty | string;
  mode: string;
  languageCode: string | null;
  capturedAt: string;
  serviceLine: string | null;
  projectId: number | null;
  /** Null when the notice text is no longer stored. */
  notice: ConsentNotice | null;
  purposes: ConsentPurpose[];
  /** Only on a WITHDRAWAL consent. */
  withdrawalReason: string | null;
  /** The masked number the SMS went to, e.g. ******3210. */
  smsPhone: string | null;
  /** The beneficiary's full name from identity; null when identity has none yet. */
  beneficiaryName: string | null;
}

/**
 * Error codes, chosen by error.code from Consent-API (never by its message), plus LINK_INVALID
 * (no usable consent ID in the link), NETWORK (no answer) and UNKNOWN.
 */
export const CONSENT_ERROR_CODES = [
  'LINK_INVALID',
  'VALIDATION_FAILED',
  'OTP_INVALID',
  'OTP_EXPIRED',
  'RATE_LIMITED',
  'UNAUTHENTICATED',
  'NOT_FOUND',
  'DEPENDENCY_UNAVAILABLE',
  'NETWORK',
  'UNKNOWN',
] as const;

export type ConsentErrorCode = (typeof CONSENT_ERROR_CODES)[number];

export function isConsentErrorCode(value: unknown): value is ConsentErrorCode {
  return typeof value === 'string' && (CONSENT_ERROR_CODES as readonly string[]).includes(value);
}

/** A failed call: the code to show a message for, and the traceId to give support staff. */
export class ConsentApiError extends Error {
  constructor(
    readonly code: ConsentErrorCode,
    readonly traceId: string | null = null,
  ) {
    super(code);
    this.name = 'ConsentApiError';
  }
}

export function toConsentApiError(error: unknown): ConsentApiError {
  return error instanceof ConsentApiError ? error : new ConsentApiError('UNKNOWN');
}
