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

import { consentIdFromUrl } from './consent-id';

describe('consentIdFromUrl', () => {
  it('reads the ID that follows the ? directly', () => {
    expect(consentIdFromUrl('?26122212345')).toBe('26122212345');
  });

  it('also accepts ?consentId=..., and ignores what follows &', () => {
    expect(consentIdFromUrl('?consentId=26122212345')).toBe('26122212345');
    expect(consentIdFromUrl('?26122212345&lang=hi')).toBe('26122212345');
  });

  it('accepts an older consent UUID', () => {
    expect(consentIdFromUrl('?3f2b9c1e-7d4a-4c2e-9b1a-0e5d6f7a8b9c')).toBe('3f2b9c1e-7d4a-4c2e-9b1a-0e5d6f7a8b9c');
  });

  it('gives null for anything else, so no API is called', () => {
    for (const search of ['', '?', '?2612221234', '?261222123456', '?abc', '?<script>', '?%E0%A4%A']) {
      expect(consentIdFromUrl(search)).withContext(search).toBeNull();
    }
  });
});
