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
import { Router } from '@angular/router';

import { MOCK_CONSENT_ID } from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, signInVerified, testProviders } from '@/testing';

import { LinkPage } from './link.page';

describe('LinkPage', () => {
  let navigate: jasmine.Spy;

  function setUp(): void {
    TestBed.configureTestingModule({ imports: [LinkPage], providers: testProviders() });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  }

  async function open(consentId: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(LinkPage);
    fixture.componentRef.setInput('consentId', consentId);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('keeps the Consent ID and goes to the first screen, showing nothing of the consent', async () => {
    setUp();
    await open(MOCK_CONSENT_ID);
    expect(TestBed.inject(SessionService).linkConsentId()).toBe(MOCK_CONSENT_ID);
    expect(navigate).toHaveBeenCalledWith(['/self'], { replaceUrl: true });
  });

  it('goes straight to the consent when this tab already verified it', async () => {
    setUp();
    await signInVerified(instantMockApi(), TestBed.inject(SessionService));
    await open(MOCK_CONSENT_ID);
    expect(navigate).toHaveBeenCalledWith(['/self/consents', MOCK_CONSENT_ID], { replaceUrl: true });
  });

  it('says when the link is broken, and offers to type the details', async () => {
    setUp();
    const el = await open('x<');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('This link does not work');
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/self');
    expect(navigate).not.toHaveBeenCalled();
  });
});
