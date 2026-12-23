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

import {
  MOCK_BENEFICIARY_NAME,
  MOCK_CONSENT_ID,
  MOCK_LEGACY_CONSENT_ID,
  MOCK_OTP,
  MOCK_RATE_LIMITED_MOBILE,
  MOCK_SMS_DOWN_MOBILE,
  MOCK_SMS_PHONE,
  type MockConsentApi,
} from '@/core/api/mock-consent-api';
import { PortalService } from '@/core/portal.service';
import { instantMockApi, testProviders } from '@/testing';

import { PortalPage } from './portal.page';

describe('PortalPage', () => {
  let fixture: ComponentFixture<PortalPage>;
  let api: MockConsentApi;
  let el: HTMLElement;

  async function open(search = `?${MOCK_CONSENT_ID}`): Promise<void> {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [PortalPage], providers: testProviders(api, search) });
    fixture = TestBed.createComponent(PortalPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await fixture.whenStable();
    }
  }

  function type(selector: string, value: string): void {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await settle();
  }

  async function signIn(phone = MOCK_SMS_PHONE, otp = MOCK_OTP): Promise<void> {
    type('#mobile', phone);
    await submit();
    type('#otp', otp);
    await submit();
  }

  const alert = () => el.querySelector('[role=alert]')?.textContent ?? '';

  it('shows only the mobile number field, and not the consent ID', async () => {
    await open();
    expect(el.querySelectorAll('input').length).toBe(1);
    expect(el.querySelector('#mobile')).not.toBeNull();
    expect(el.textContent).not.toContain(MOCK_CONSENT_ID);
  });

  it('says the link is not valid, and calls nothing', async () => {
    await open('?123');
    expect(el.querySelector('[data-link-invalid]')?.textContent).toContain(
      'This link is not valid. Please check the SMS.',
    );
    expect(el.querySelector('form')).toBeNull();
  });

  it('asks for 10 digits and calls nothing for a bad number', async () => {
    await open();
    const send = spyOn(api, 'sendOtp').and.callThrough();
    type('#mobile', '12345');
    await submit();
    expect(el.textContent).toContain('Please check the number. Enter 10 digits.');
    expect(send).not.toHaveBeenCalled();
  });

  it('strips +91 and spaces, and says the same thing whether or not the number matched', async () => {
    await open();
    const send = spyOn(api, 'sendOtp').and.callThrough();
    type('#mobile', '+91 91234 56789');
    await submit();
    expect(send).toHaveBeenCalledWith(MOCK_CONSENT_ID, '9123456789');
    expect(el.querySelector('[data-sent]')?.textContent).toContain(
      'If this number matches our records, an OTP has been sent to it.',
    );
  });

  it('gives one message for a wrong OTP and for a number that did not match', async () => {
    await open();
    await signIn('9123456789', MOCK_OTP);
    const notMatched = alert();
    expect(notMatched).toContain('The OTP is wrong, or the number does not match our records.');

    TestBed.inject(PortalService).backToPhone();
    await settle();
    await signIn(MOCK_SMS_PHONE, '111111');
    expect(alert()).toBe(notMatched);
  });

  it('asks for the 6-digit OTP before calling the server', async () => {
    await open();
    type('#mobile', MOCK_SMS_PHONE);
    await submit();
    const verify = spyOn(api, 'verifyOtp').and.callThrough();
    type('#otp', '123');
    await submit();
    expect(el.textContent).toContain('Enter the 6-digit OTP.');
    expect(verify).not.toHaveBeenCalled();
  });

  it('offers Send OTP again only after 30 seconds', async () => {
    await open();
    type('#mobile', MOCK_SMS_PHONE);
    await submit();
    expect(el.textContent).toContain('You can ask for a new OTP in');
    expect(el.textContent).not.toContain('Send OTP again');
  });

  it('shows the rate-limit and SMS-down messages, with the trace reference', async () => {
    await open();
    type('#mobile', MOCK_RATE_LIMITED_MOBILE);
    await submit();
    expect(alert()).toContain('Too many attempts. Please try again after an hour.');
    expect(alert()).toContain('Reference for support: mock-trace');
    type('#mobile', MOCK_SMS_DOWN_MOBILE);
    await submit();
    expect(alert()).toContain('We could not send the OTP right now. Please try later.');
  });

  it('shows the consent: details, decisions, today, changed later, and the notice as plain text', async () => {
    await open();
    await signIn();
    const details = el.querySelector('[data-details]')!.textContent!;
    expect(details).toContain(MOCK_CONSENT_ID);
    expect(details).toContain('You read it yourself');
    expect(details).toContain('First consent');
    expect(details).toContain('MMU · Project 3');
    expect(details).toContain('******3210');
    const sms = el.querySelector('[data-purpose="P-SMS"]')!;
    expect(sms.querySelector('[data-decision]')!.textContent).toContain('You agreed');
    expect(sms.textContent).toContain('Withdrawn');
    expect(sms.querySelector('[data-changed-later]')).not.toBeNull();
    expect(el.querySelector('[data-purpose="P-RES"] [data-decision]')!.textContent).toContain('You declined');
    const notice = el.querySelector('[data-notice-text]')!;
    expect(notice.textContent).toContain('Who it is shared with');
    expect(notice.querySelector('.whitespace-pre-line')).not.toBeNull();
  });

  it('says when the notice text is no longer stored', async () => {
    await open(`?${MOCK_LEGACY_CONSENT_ID}`);
    await signIn();
    expect(el.textContent).toContain('From a paper form');
    expect(el.textContent).toContain('Your parent or guardian, on your behalf');
    expect(el.textContent).toContain('The notice text for this consent is no longer stored.');
  });

  it('names the beneficiary in the heading, and says "Your consent" when there is no name', async () => {
    await open();
    await signIn();
    expect(el.querySelector('[data-heading]')!.textContent).toContain(`${MOCK_BENEFICIARY_NAME} Consent`);
    TestBed.resetTestingModule();
    await open(`?${MOCK_LEGACY_CONSENT_ID}`);
    await signIn();
    expect(el.querySelector('[data-heading]')!.textContent!.trim()).toBe('Your consent');
  });

  it('offers Withdraw consent, which explains how to withdraw and calls no API', async () => {
    await open();
    await signIn();
    const calls = [spyOn(api, 'sendOtp'), spyOn(api, 'verifyOtp'), spyOn(api, 'getConsent')];
    expect(el.querySelector('[data-withdraw-info]')).toBeNull();
    const withdraw = el.querySelector<HTMLButtonElement>('[data-withdraw]')!;
    expect(withdraw.textContent).toContain('Withdraw consent');
    withdraw.click();
    await settle();
    expect(el.querySelector('[data-withdraw-info]')!.textContent).toContain('Online withdrawal is not available yet.');
    expect(el.querySelector('[data-details]')).not.toBeNull();
    expect(calls.some((spy) => spy.calls.any())).toBeFalse();
  });
});
