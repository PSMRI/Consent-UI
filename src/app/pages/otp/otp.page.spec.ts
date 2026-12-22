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

import { MOCK_OTP } from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { testProviders } from '@/testing';

import { OtpPage } from './otp.page';

describe('OtpPage', () => {
  let fixture: ComponentFixture<OtpPage>;
  let navigate: jasmine.Spy;
  let session: SessionService;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [OtpPage], providers: testProviders() });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    session = TestBed.inject(SessionService);
    session.startOtp({ otpRef: 'r', consentId: 'CN-1', mobileNumber: '9876543210', resendAt: Date.now() + 30_000 });
    fixture = TestBed.createComponent(OtpPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function enter(otp: string): Promise<void> {
    const input = el.querySelector<HTMLInputElement>('#otp')!;
    input.value = otp;
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  it('waits before offering a new OTP', () => {
    expect(el.textContent).toContain('You can ask for a new OTP in');
    expect(el.textContent).not.toContain('Send OTP again');
  });

  it('asks for six digits', async () => {
    await enter('12');
    expect(el.textContent).toContain('Enter the 6-digit OTP.');
  });

  it('shows the tries left after a wrong OTP, then locks', async () => {
    await enter('111111');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Tries left: 2.');
    await enter('111111');
    await enter('111111');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Too many wrong tries');
    expect(el.querySelector<HTMLInputElement>('#otp')!.disabled).toBeTrue();
  });

  it('signs in and opens the consent', async () => {
    await enter(MOCK_OTP);
    expect(session.token()).toBeTruthy();
    expect(navigate).toHaveBeenCalledWith(['/consent']);
  });
});
