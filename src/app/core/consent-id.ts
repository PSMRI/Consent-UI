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

import { DOCUMENT } from '@angular/common';
import { inject, InjectionToken } from '@angular/core';

/** The page's query string, e.g. "?26122212345". A token so tests can give another link. */
export const LOCATION_SEARCH = new InjectionToken<string>('LOCATION_SEARCH', {
  providedIn: 'root',
  factory: () => inject(DOCUMENT).location?.search ?? '',
});

/**
 * The consent ID from the SMS link https://<host>/consent/?26122212345 (also accepts
 * ?consentId=...). Read from location.search, not the router: the router would make
 * ?26122212345 a query parameter named 26122212345 with an empty value.
 * New IDs are 11 digits; older consents have a UUID. Anything else gives null.
 */
export function consentIdFromUrl(search: string): string | null {
  let raw: string;
  try {
    raw = decodeURIComponent(search.replace(/^\?/, '')).split('&')[0].trim();
  } catch {
    return null;
  }
  if (raw.includes('=')) {
    raw = raw.split('=')[1].trim();
  }
  return /^\d{11}$/.test(raw) || /^[0-9a-fA-F-]{36}$/.test(raw) ? raw : null;
}
