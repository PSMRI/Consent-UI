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

import { MOCK_CONSENT_ID, MockConsentApi } from '@/core/api/mock-consent-api';
import { ConsentStore } from '@/core/consent-store.service';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, signInVerified, testProviders } from '@/testing';

import { HistoryPage } from './history.page';

describe('HistoryPage', () => {
  let fixture: ComponentFixture<HistoryPage>;
  let api: MockConsentApi;
  let el: HTMLElement;

  beforeEach(async () => {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [HistoryPage], providers: testProviders(api) });
    await signInVerified(api, TestBed.inject(SessionService));
  });

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(HistoryPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function purpose(code: string): HTMLElement {
    return el.querySelector<HTMLElement>(`[data-current] [data-purpose="${code}"]`)!;
  }

  it('says which number was verified', async () => {
    await render();
    expect(el.textContent).toContain('Verified with ******3210');
  });

  it('shows each purpose now, with Withdraw only where allowed', async () => {
    await render();
    expect(purpose('ABHA_LINK').textContent).toContain('Given');
    expect(purpose('ABHA_LINK').querySelector('a')?.getAttribute('href')).toBe('/self/withdraw/ABHA_LINK');
    expect(purpose('TREATMENT').querySelector('a')).toBeNull();
    expect(purpose('TREATMENT').textContent).toContain('Cannot be withdrawn');
    expect(purpose('RESEARCH').textContent).toContain('Withdrawn');
    expect(purpose('RESEARCH').querySelector('a')).toBeNull();
  });

  it('lists every consent, newest first, with the one from the SMS marked', async () => {
    await render();
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-consent]'));
    expect(items.map((i) => i.dataset['consent'])).toEqual(['CN-2026-000201', MOCK_CONSENT_ID, 'CN-2025-004410']);
    expect(items[1].querySelector('[data-from-sms]')).toBeTruthy();
    expect(items[0].querySelector('[data-from-sms]')).toBeNull();
    expect(items[1].querySelector('a')?.getAttribute('href')).toBe(`/self/consents/${MOCK_CONSENT_ID}`);
  });

  it('names who gave each consent and what was decided', async () => {
    await render();
    const guardian = el.querySelector<HTMLElement>('[data-consent="CN-2025-004410"]')!;
    expect(guardian.textContent).toContain('Your parent or guardian, on your behalf');
    const linked = el.querySelector<HTMLElement>(`[data-consent="${MOCK_CONSENT_ID}"]`)!;
    expect(linked.textContent).toContain('SMS reminders about visits and medicines');
    expect(linked.textContent).toContain('You declined');
    expect(linked.textContent).toContain('You agreed');
  });

  it('confirms a withdrawal made just before', async () => {
    TestBed.inject(ConsentStore).lastWithdrawal.set({ purposeCode: 'ABHA_LINK', name: 'ABHA linking' });
    await render();
    expect(el.querySelector('[data-withdrawn]')?.textContent).toContain(
      'You have withdrawn consent for “ABHA linking”',
    );
  });

  it('shows an error with a retry when loading fails', async () => {
    const get = spyOn(api, 'getConsents').and.rejectWith(new Error('x'));
    await render();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Something went wrong');
    get.and.callThrough();
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Try again'))!
      .click();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(el.querySelectorAll('[data-consent]').length).toBe(3);
  });
});
