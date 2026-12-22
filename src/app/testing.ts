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

import { provideZonelessChangeDetection, type EnvironmentProviders, type Provider } from '@angular/core';

import { ConsentApi } from './core/api/consent-api';
import { MOCK_CONSENT_ID, MockConsentApi } from './core/api/mock-consent-api';
import { LOCATION_SEARCH } from './core/consent-id';

/** A mock API that answers at once. */
export function instantMockApi(): MockConsentApi {
  const api = new MockConsentApi();
  api.delayMs = 0;
  return api;
}

/** Zoneless, the given mock API, English text, and the page opened from the SMS link `search`. */
export function testProviders(
  api: MockConsentApi = instantMockApi(),
  search = `?${MOCK_CONSENT_ID}`,
): (Provider | EnvironmentProviders)[] {
  localStorage.setItem('consent-ui.lang', 'en');
  return [
    provideZonelessChangeDetection(),
    { provide: ConsentApi, useValue: api },
    { provide: LOCATION_SEARCH, useValue: search },
  ];
}
