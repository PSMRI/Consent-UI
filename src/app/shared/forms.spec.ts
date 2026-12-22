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

import { MOBILE_PATTERN, normalizeMobile, OTP_PATTERN } from './forms';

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

  it('accepts only 6-digit OTPs', () => {
    expect(OTP_PATTERN.test('123456')).toBeTrue();
    expect(OTP_PATTERN.test('12345')).toBeFalse();
    expect(OTP_PATTERN.test('1234567')).toBeFalse();
  });
});
