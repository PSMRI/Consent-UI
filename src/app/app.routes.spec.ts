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

import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlSegment, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { SessionService } from '@/core/session/session.service';
import { testProviders } from '@/testing';

import { consentIdOnly, routes } from './app.routes';

describe('routes: the SMS link', () => {
  const seg = (...paths: string[]) => paths.map((p) => new UrlSegment(p, {}));

  it('takes one Consent ID-like segment as the link (app served under /consent/)', () => {
    expect(consentIdOnly(seg('26122280321'))?.posParams?.['consentId'].path).toBe('26122280321');
    expect(consentIdOnly(seg('CN-2026-000123'))).not.toBeNull();
  });

  it('never takes a page name, a bad ID or a longer path', () => {
    for (const path of [seg('self'), seg('help'), seg('consent'), seg('a<b>'), seg('ab'), seg('x', 'y')]) {
      expect(consentIdOnly(path)).toBeNull();
    }
  });

  for (const url of ['/consent/26122280321', '/26122280321']) {
    it(`${url} keeps the Consent ID and lands on the mobile number screen`, async () => {
      TestBed.configureTestingModule({
        providers: [...testProviders(), provideRouter(routes, withComponentInputBinding())],
      });
      const router = TestBed.inject(Router);
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl(url);
      await harness.fixture.whenStable();
      expect(TestBed.inject(SessionService).linkConsentId()).toBe('26122280321');
      expect(router.url).toBe('/self');
    });
  }
});
