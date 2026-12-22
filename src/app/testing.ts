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

import { provideZonelessChangeDetection, type Provider, type EnvironmentProviders } from '@angular/core';
import { provideRouter } from '@angular/router';

import { ConsentApi } from './core/api/consent-api';
import { MockConsentApi } from './core/api/mock-consent-api';

/** A mock API that answers at once. */
export function instantMockApi(): MockConsentApi {
  const api = new MockConsentApi();
  api.delayMs = 0;
  return api;
}

/** Zoneless, a router, the given mock API, English text, and empty storage. */
export function testProviders(api: MockConsentApi = instantMockApi()): (Provider | EnvironmentProviders)[] {
  sessionStorage.clear();
  localStorage.setItem('consent-ui.lang', 'en');
  return [provideZonelessChangeDetection(), provideRouter([]), { provide: ConsentApi, useValue: api }];
}
