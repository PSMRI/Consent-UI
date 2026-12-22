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

import { MockConsentApi } from '@/core/api/mock-consent-api';
import { ConsentStore } from '@/core/consent-store.service';
import { I18nService } from '@/core/i18n/i18n.service';
import { SessionService } from '@/core/session/session.service';
import { instantMockApi, testProviders } from '@/testing';

import { ConsentDetailsPage } from './consent-details.page';

describe('ConsentDetailsPage', () => {
  let fixture: ComponentFixture<ConsentDetailsPage>;
  let api: MockConsentApi;
  let el: HTMLElement;

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(ConsentDetailsPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
    // The load starts in an effect; let it finish and render.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function purpose(code: string): HTMLElement {
    return el.querySelector<HTMLElement>(`[data-purpose=${code}]`)!;
  }

  beforeEach(async () => {
    api = instantMockApi();
    TestBed.configureTestingModule({ imports: [ConsentDetailsPage], providers: testProviders(api) });
    TestBed.inject(SessionService).signIn('mock-session-token', 600);
    await render();
  });

  it('shows who gave the consent and where', () => {
    expect(el.textContent).toContain('CN-2026-000123');
    expect(el.textContent).toContain('Primary Health Centre, Rampur');
  });

  it('offers Withdraw only on active purposes that can be withdrawn', () => {
    expect(purpose('ABHA_LINK').querySelector('a')?.textContent).toContain('Withdraw');
    expect(purpose('TREATMENT').querySelector('a')).toBeNull();
    expect(purpose('TREATMENT').textContent).toContain('Cannot be withdrawn');
    expect(purpose('RESEARCH').querySelector('a')).toBeNull();
    expect(purpose('RESEARCH').textContent).toContain('Withdrawn on');
    expect(purpose('SCHEMES').textContent).toContain('Ended on');
  });

  it('reloads the texts in the new language', async () => {
    const getRecord = spyOn(api, 'getRecord').and.callThrough();
    TestBed.inject(I18nService).setLang('hi');
    await render();
    expect(getRecord).toHaveBeenCalledWith('mock-session-token', 'hi');
    expect(el.textContent).toContain('प्राथमिक स्वास्थ्य केंद्र');
  });

  it('confirms a withdrawal with the purpose named in the current language', async () => {
    const store = TestBed.inject(ConsentStore);
    await store.withdraw({ purposeCode: 'FOLLOW_UP', reasonCode: null, reasonText: null, languageCode: 'en' });
    TestBed.inject(I18nService).setLang('hi');
    await render();
    expect(el.querySelector('[role=status]')?.textContent).toContain('SMS और फ़ोन से रिमाइंडर');
  });

  it('shows an error with a retry when loading fails', async () => {
    TestBed.inject(ConsentStore).clear();
    spyOn(api, 'getRecord').and.rejectWith(new Error('boom'));
    await render();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Something went wrong');
    expect(el.textContent).toContain('Try again');
  });
});
