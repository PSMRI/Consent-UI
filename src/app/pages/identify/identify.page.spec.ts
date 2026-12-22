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
import { Router } from '@angular/router';

import { MOCK_CONSENT_ID, MOCK_RATE_LIMITED_MOBILE, MockConsentApi } from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, testProviders } from '@/testing';

import { IdentifyPage } from './identify.page';

describe('IdentifyPage', () => {
  let fixture: ComponentFixture<IdentifyPage>;
  let api: MockConsentApi;
  let navigate: jasmine.Spy;
  let el: HTMLElement;

  async function setUp(before?: () => void): Promise<void> {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [IdentifyPage], providers: testProviders(api) });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    before?.();
    fixture = TestBed.createComponent(IdentifyPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  function type(selector: string, value: string): void {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function value(selector: string): string {
    return el.querySelector<HTMLInputElement>(selector)!.value;
  }

  async function submit(): Promise<void> {
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  const openLink = (id: string) => () => TestBed.inject(SessionService).openLink(id);

  it('asks only for the mobile number; the Consent ID from the SMS link is not shown', async () => {
    await setUp(openLink(MOCK_CONSENT_ID));
    expect(el.querySelectorAll('input').length).toBe(1);
    expect(value('#mobile')).toBe('');
    expect(el.textContent).not.toContain(MOCK_CONSENT_ID);
  });

  it('without the SMS link, asks to open it and shows no form', async () => {
    await setUp();
    expect(el.querySelector('[data-need-link]')?.textContent).toContain('Open the link in the SMS');
    expect(el.querySelector('form')).toBeNull();
  });

  it('fills the number back in after "Change details" on the OTP screen', async () => {
    await setUp(() =>
      TestBed.inject(SessionService).startOtp({
        challengeId: 'c',
        consentId: 'CN-2026-000201',
        mobileNumber: '9876543210',
        maskedPhone: '******3210',
        resendAt: 0,
      }),
    );
    expect(value('#mobile')).toBe('9876543210');
  });

  it('shows what is wrong and calls nothing', async () => {
    await setUp(openLink(MOCK_CONSENT_ID));
    const find = spyOn(api, 'findConsent').and.callThrough();
    type('#mobile', '12345');
    await submit();
    expect(el.textContent).toContain('Enter a 10-digit mobile number.');
    expect(find).not.toHaveBeenCalled();
  });

  it('sends the OTP straight away, without looking up the consent, and moves to the OTP screen', async () => {
    await setUp(openLink(MOCK_CONSENT_ID));
    const find = spyOn(api, 'findConsent').and.callThrough();
    const send = spyOn(api, 'sendOtp').and.callThrough();
    type('#mobile', '+91 98765 43210');
    await submit();
    expect(send).toHaveBeenCalledWith({ phone: '9876543210', consentId: MOCK_CONSENT_ID });
    expect(find).not.toHaveBeenCalled();
    const pending = TestBed.inject(SessionService).pendingOtp();
    expect(pending?.consentId).toBe(MOCK_CONSENT_ID);
    expect(pending?.maskedPhone).toBe('******3210');
    expect(navigate).toHaveBeenCalledWith(['/self/otp']);
  });

  it('shows a rate-limit error from the server', async () => {
    await setUp(openLink(MOCK_CONSENT_ID));
    type('#mobile', MOCK_RATE_LIMITED_MOBILE);
    await submit();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Too many requests');
    expect(navigate).not.toHaveBeenCalled();
  });
});
