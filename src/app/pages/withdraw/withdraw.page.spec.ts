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

  beforeEach(() => {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [WithdrawPage], providers: testProviders(api) });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    TestBed.inject(SessionService).signIn('mock-session-token', 600);
  });

  it('withdraws with the chosen reason and returns to the consent', async () => {
    await open('FOLLOW_UP');
    const withdraw = spyOn(api, 'withdraw').and.callThrough();
    const other = Array.from(el.querySelectorAll('label')).find((l) => l.textContent?.includes('Another reason'));
    other!.querySelector('input')!.click();
    await fixture.whenStable();
    const text = el.querySelector<HTMLTextAreaElement>('#reason-text')!;
    text.value = '  Too many messages ';
    text.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    expect(withdraw).toHaveBeenCalledWith('mock-session-token', {
      purposeCode: 'FOLLOW_UP',
      reasonCode: 'OTHER',
      reasonText: 'Too many messages',
      languageCode: 'en',
    });
    expect(navigate).toHaveBeenCalledWith(['/consent']);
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

  it('does not offer to withdraw a required or already withdrawn purpose', async () => {
    for (const code of ['TREATMENT', 'RESEARCH', 'NO_SUCH_PURPOSE']) {
      await open(code);
      expect(el.querySelector('button[type=submit]')).withContext(code).toBeNull();
      expect(el.textContent).withContext(code).toContain('This item cannot be withdrawn here.');
    }
  });
});
