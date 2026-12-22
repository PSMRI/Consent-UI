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

import { CONSENT_ID_PATTERN, MOBILE_PATTERN, normalizeConsentId, normalizeMobile } from './forms';

describe('form helpers', () => {
  it('normalizes mobile numbers typed in common ways', () => {
    expect(normalizeMobile('98765 43210')).toBe('9876543210');
    expect(normalizeMobile('+91-98765-43210')).toBe('9876543210');
    expect(normalizeMobile('09876543210')).toBe('9876543210');
  });

  it('accepts only Indian mobile numbers', () => {
    expect(MOBILE_PATTERN.test('9876543210')).toBeTrue();
    expect(MOBILE_PATTERN.test('1234567890')).toBeFalse();
    expect(MOBILE_PATTERN.test('987654321')).toBeFalse();
  });

  it('normalizes and checks Consent IDs', () => {
    expect(normalizeConsentId(' CN-2026 000123 ')).toBe('CN-2026000123');
    expect(CONSENT_ID_PATTERN.test('3f2b9c1e-7d4a-4c2e-9b1a-0e5d6f7a8b9c')).toBeTrue();
    expect(CONSENT_ID_PATTERN.test('CN-2026-000123')).toBeTrue();
    expect(CONSENT_ID_PATTERN.test('CN')).toBeFalse();
    expect(CONSENT_ID_PATTERN.test('CN<script>')).toBeFalse();
  });
});
