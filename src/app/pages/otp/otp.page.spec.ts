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

import {
  MOCK_BEN_REG_ID,
  MOCK_CONSENT_ID,
  MOCK_NOT_LINKED_CONSENT_ID,
  MOCK_OTP,
  type MockConsentApi,
} from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, testProviders } from '@/testing';

import { OtpPage } from './otp.page';

describe('OtpPage', () => {
  let fixture: ComponentFixture<OtpPage>;
  let navigate: jasmine.Spy;
  let session: SessionService;
  let el: HTMLElement;

  let api: MockConsentApi;

  async function setUp(consentId: string = MOCK_CONSENT_ID): Promise<void> {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [OtpPage], providers: testProviders(api) });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    session = TestBed.inject(SessionService);
    const challenge = await api.sendOtp({ phone: '9876543210', consentId });
    session.startOtp({
      challengeId: challenge.challengeId,
      consentId,
      mobileNumber: '9876543210',
      maskedPhone: challenge.maskedPhone,
      resendAt: Date.now() + 30_000,
    });
    fixture = TestBed.createComponent(OtpPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => setUp());

  async function enter(otp: string): Promise<void> {
    const input = el.querySelector<HTMLInputElement>('#otp')!;
    input.value = otp;
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  it('names the masked number the OTP went to', () => {
    expect(el.textContent).toContain('We have sent an OTP by SMS to ******3210.');
  });

  it('waits before offering a new OTP', () => {
    expect(el.textContent).toContain('You can ask for a new OTP in');
    expect(el.textContent).not.toContain('Send OTP again');
  });

  it('asks for the digits of the OTP', async () => {
    await enter('12');
    expect(el.textContent).toContain('Enter the OTP from the SMS.');
  });

  it('shows the tries left after a wrong OTP, then locks', async () => {
    await enter('111111');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Tries left: 2.');
    await enter('111111');
    await enter('111111');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Too many wrong tries');
    expect(el.querySelector<HTMLInputElement>('#otp')!.disabled).toBeTrue();
  });

  it('only after the OTP is verified, looks up the consent, signs in for its patient and opens all consents', async () => {
    const find = spyOn(api, 'findConsent').and.callThrough();
    await enter('111111');
    expect(find).not.toHaveBeenCalled();
    await enter(MOCK_OTP);
    expect(find).toHaveBeenCalledOnceWith(MOCK_CONSENT_ID);
    expect(session.current()).toEqual(
      jasmine.objectContaining({ consentId: MOCK_CONSENT_ID, beneficiaryRegId: MOCK_BEN_REG_ID }),
    );
    expect(navigate).toHaveBeenCalledWith(['/self/consents']);
  });

  it("says when, after the OTP, the link's consent is unknown or not linked, and stays signed out", async () => {
    TestBed.resetTestingModule();
    await setUp('CN-0000-1');
    await enter(MOCK_OTP);
    expect(el.querySelector('[role=alert]')?.textContent).toContain('We could not find this consent');
    TestBed.resetTestingModule();
    await setUp(MOCK_NOT_LINKED_CONSENT_ID);
    await enter(MOCK_OTP);
    expect(el.querySelector('[role=alert]')?.textContent).toContain('not linked to a patient record');
    expect(session.current()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('goes back to change the details, keeping them filled in', () => {
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Change mobile number'))!
      .click();
    expect(navigate).toHaveBeenCalledWith(['/self']);
    expect(session.pendingOtp()?.mobileNumber).toBe('9876543210');
  });
});
