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
import { MOCK_BEN_REG_ID, MOCK_CONSENT_ID, MOCK_OTP, MockConsentApi } from './core/api/mock-consent-api';
import type { SessionService } from './core/session/session.service';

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

/** Sends and verifies an OTP on the mock, then signs in as the beneficiary would. */
export async function signInVerified(
  api: MockConsentApi,
  session: SessionService,
  consentId: string = MOCK_CONSENT_ID,
): Promise<void> {
  const { challengeId, maskedPhone } = await api.sendOtp({ phone: '9876543210', consentId });
  await api.verifyOtp(challengeId, MOCK_OTP);
  session.signIn({ consentId, beneficiaryRegId: MOCK_BEN_REG_ID, challengeId, maskedPhone });
}
