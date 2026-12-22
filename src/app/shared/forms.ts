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

/** Consent IDs as printed in the SMS: letters, digits, `-` and `/`. */
/** A Consent ID as Consent-API issues them (e.g. CN-2026-000123, or a UUID). */
export const CONSENT_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.:-]{3,63}$/;
/** An Indian mobile number: 10 digits starting 6–9. */
export const MOBILE_PATTERN = /^[6-9]\d{9}$/;
/** Consent-API OTPs are 4 to 8 digits (6 today). */
export const OTP_PATTERN = /^\d{4,8}$/;

/** Spaces removed, as people often copy it from an SMS. Case is kept: IDs may be UUIDs. */
export function normalizeConsentId(value: string): string {
  return value.replace(/\s+/g, '');
}

/** The 10-digit number, without spaces, dashes, +91 or a leading 0. */
export function normalizeMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}
