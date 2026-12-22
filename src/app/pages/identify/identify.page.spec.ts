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

import { MockConsentApi } from '@/core/api/mock-consent-api';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, testProviders } from '@/testing';

import { IdentifyPage } from './identify.page';

describe('IdentifyPage', () => {
  let fixture: ComponentFixture<IdentifyPage>;
  let api: MockConsentApi;
  let navigate: jasmine.Spy;
  let el: HTMLElement;

  async function setUp(id?: string): Promise<void> {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [IdentifyPage], providers: testProviders(api) });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(IdentifyPage);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  function type(selector: string, value: string): void {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function submit(): Promise<void> {
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  it('fills the Consent ID from the link', async () => {
    await setUp('cn-2026-1');
    expect(el.querySelector<HTMLInputElement>('#consent-id')!.value).toBe('CN-2026-1');
  });

  it('shows what is wrong and sends nothing', async () => {
    await setUp();
    const send = spyOn(api, 'sendOtp').and.callThrough();
    type('#consent-id', 'x');
    type('#mobile', '12345');
    await submit();
    expect(el.textContent).toContain('Enter the Consent ID as it is written in the SMS.');
    expect(el.textContent).toContain('Enter a 10-digit mobile number.');
    expect(send).not.toHaveBeenCalled();
  });

  it('sends the OTP with clean values and moves to the OTP screen', async () => {
    await setUp();
    const send = spyOn(api, 'sendOtp').and.callThrough();
    type('#consent-id', ' cn-2026-000123 ');
    type('#mobile', '+91 98765 43210');
    await submit();
    expect(send).toHaveBeenCalledWith({ consentId: 'CN-2026-000123', mobileNumber: '9876543210', languageCode: 'en' });
    expect(TestBed.inject(SessionService).pendingOtp()?.consentId).toBe('CN-2026-000123');
    expect(navigate).toHaveBeenCalledWith(['/otp']);
  });

  it('shows a rate-limit error from the server', async () => {
    await setUp();
    type('#consent-id', 'CN-LIMIT');
    type('#mobile', '9876543210');
    await submit();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Too many requests');
    expect(navigate).not.toHaveBeenCalled();
  });
});
