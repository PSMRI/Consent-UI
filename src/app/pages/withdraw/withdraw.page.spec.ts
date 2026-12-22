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

import { ConsentApiError } from '@/core/api/consent.models';
import { MOCK_BEN_REG_ID, MOCK_CONSENT_ID, MockConsentApi } from '@/core/api/mock-consent-api';
import { ConsentStore } from '@/core/consent-store.service';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, signInVerified, testProviders } from '@/testing';

import { WithdrawPage } from './withdraw.page';

describe('WithdrawPage', () => {
  let fixture: ComponentFixture<WithdrawPage>;
  let api: MockConsentApi;
  let navigate: jasmine.Spy;
  let el: HTMLElement;

  async function open(purposeCode: string): Promise<void> {
    fixture = TestBed.createComponent(WithdrawPage);
    fixture.componentRef.setInput('purposeCode', purposeCode);
    el = fixture.nativeElement;
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [WithdrawPage], providers: testProviders(api) });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    await signInVerified(api, TestBed.inject(SessionService));
  });

  it('withdraws with the verified OTP, the shown version and the reason, then returns to the list', async () => {
    await open('SMS_REMINDERS');
    const withdraw = spyOn(api, 'withdraw').and.callThrough();
    const other = Array.from(el.querySelectorAll('label')).find((l) => l.textContent?.includes('Another reason'));
    other!.querySelector('input')!.click();
    await fixture.whenStable();
    const text = el.querySelector<HTMLTextAreaElement>('#reason-text')!;
    text.value = '  Too many messages ';
    text.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    expect(withdraw).toHaveBeenCalledWith(MOCK_BEN_REG_ID, {
      purposeCode: 'SMS_REMINDERS',
      versionNo: 1,
      reasonCode: 'OTHER',
      reasonText: 'Too many messages',
      consentId: MOCK_CONSENT_ID,
      otpChallengeId: TestBed.inject(SessionService).current()!.challengeId,
    });
    expect(navigate).toHaveBeenCalledWith(['/self/consents']);
    expect(TestBed.inject(ConsentStore).purpose('SMS_REMINDERS')?.status).toBe('WITHDRAWN');
    expect(TestBed.inject(ConsentStore).lastWithdrawal()?.purposeCode).toBe('SMS_REMINDERS');
  });

  it('sends no reason text unless the reason is Other', async () => {
    await open('ABHA_LINK');
    const withdraw = spyOn(api, 'withdraw').and.callThrough();
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    expect(withdraw.calls.mostRecent().args[1]).toEqual(
      jasmine.objectContaining({ reasonCode: null, reasonText: null }),
    );
  });

  it('shows a refusal from the server and stays', async () => {
    await open('ABHA_LINK');
    spyOn(api, 'withdraw').and.rejectWith(new ConsentApiError('OTP_NOT_VERIFIED'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Please sign in with a new OTP');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not offer to withdraw a required or already withdrawn purpose', async () => {
    for (const code of ['TREATMENT', 'RESEARCH', 'NO_SUCH_PURPOSE']) {
      await open(code);
      expect(el.querySelector('button[type=submit]')).withContext(code).toBeNull();
      expect(el.textContent).withContext(code).toContain('This item cannot be withdrawn here.');
    }
  });
});
