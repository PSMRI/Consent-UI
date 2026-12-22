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

import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { MOCK_CONSENT_ID } from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, signInVerified, testProviders } from '@/testing';

import { ConsentDetailsPage } from './consent-details.page';

describe('ConsentDetailsPage', () => {
  let fixture: ComponentFixture<ConsentDetailsPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    const api = instantMockApi();
    TestBed.configureTestingModule({ imports: [ConsentDetailsPage], providers: testProviders(api) });
    await signInVerified(api, TestBed.inject(SessionService));
  });

  async function open(consentId: string): Promise<void> {
    fixture = TestBed.createComponent(ConsentDetailsPage);
    fixture.componentRef.setInput('consentId', consentId);
    el = fixture.nativeElement;
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('shows the consent in full', async () => {
    await open(MOCK_CONSENT_ID);
    const text = el.textContent ?? '';
    expect(text).toContain(MOCK_CONSENT_ID);
    expect(text).toContain('Read out to you');
    expect(text).toContain('English');
    expect(text).toContain('First consent');
    expect(text).toContain('HWC');
  });

  it('shows each purpose as decided then and as it stands now, with Withdraw where allowed', async () => {
    await open(MOCK_CONSENT_ID);
    const research = el.querySelector<HTMLElement>('[data-purpose="RESEARCH"]')!;
    expect(research.textContent).toContain('In this consent: You agreed');
    expect(research.textContent).toContain('Withdrawn');
    expect(research.querySelector('a')).toBeNull();
    const reminders = el.querySelector<HTMLElement>('[data-purpose="SMS_REMINDERS"]')!;
    expect(reminders.textContent).toContain('In this consent: You declined');
    expect(reminders.querySelector('a')?.getAttribute('href')).toBe('/self/withdraw/SMS_REMINDERS');
  });

  it("says when the consent is not this patient's", async () => {
    await open('CN-0000-1');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('We could not find this consent');
  });
});
