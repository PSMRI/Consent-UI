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

import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { MOCK_CONSENT_ID, MOCK_OTP, MOCK_SMS_PHONE, type MockConsentApi } from '@/core/api/mock-consent-api';
import { PortalService } from '@/core/portal.service';
import { instantMockApi, testProviders } from '@/testing';

import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let api: MockConsentApi;
  let el: HTMLElement;

  beforeEach(async () => {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [App], providers: testProviders(api, `?${MOCK_CONSENT_ID}`) });
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function showConsent(): Promise<void> {
    const portal = TestBed.inject(PortalService);
    await portal.sendOtp(MOCK_SMS_PHONE);
    await portal.verifyOtp(MOCK_OTP);
    await fixture.whenStable();
  }

  it('says "Consent details" in the header and offers the languages in a dropdown', () => {
    expect(el.querySelector('header')!.textContent).toContain('Consent details');
    const select = el.querySelector<HTMLSelectElement>('[data-language]')!;
    expect(Array.from(select.options).map((o) => o.value)).toEqual(['en', 'hi', 'as']);
    select.value = 'hi';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(el.querySelector('header')!.textContent).toContain('सहमति का विवरण');
  });

  it('shows Download in the header only once a consent is open', async () => {
    expect(el.querySelector('[data-download]')).toBeNull();
    await showConsent();
    expect(el.querySelector('[data-download]')).not.toBeNull();
  });

  it('downloads through the print window, naming the file by consent ID only', async () => {
    await showConsent();
    document.title = 'Consent portal';
    let titleWhilePrinting = '';
    spyOn(window, 'print').and.callFake(() => (titleWhilePrinting = document.title));
    el.querySelector<HTMLButtonElement>('[data-download]')!.click();
    expect(window.print).toHaveBeenCalledTimes(1);
    expect(titleWhilePrinting).toBe(`Consent-${MOCK_CONSENT_ID}`);
    window.dispatchEvent(new Event('afterprint'));
    expect(document.title).toBe('Consent portal');
  });
});
