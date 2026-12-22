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

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { testProviders } from '../../testing';
import { SESSION_MINUTES, SessionService } from './session.service';

describe('SessionService', () => {
  let session: SessionService;
  let navigate: jasmine.Spy;
  const pending = {
    challengeId: 'c1',
    consentId: 'CN-1',
    beneficiaryRegId: 7,
    mobileNumber: '9876543210',
    maskedPhone: '******3210',
    resendAt: 0,
  };
  const visit = { consentId: 'CN-1', beneficiaryRegId: 7, challengeId: 'c1', maskedPhone: '******3210' };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders() });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    session = TestBed.inject(SessionService);
  });

  afterEach(() => jasmine.clock().uninstall());

  it('keeps the OTP step until sign-in, then the verified visit', () => {
    session.startOtp(pending);
    expect(session.pendingOtp()?.challengeId).toBe('c1');
    session.signIn(visit);
    expect(session.pendingOtp()).toBeNull();
    expect(session.current()?.beneficiaryRegId).toBe(7);
    expect(JSON.parse(sessionStorage.getItem('consent-ui.session') ?? '{}').challengeId).toBe('c1');
  });

  it(`ends the visit after ${SESSION_MINUTES} minutes`, () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 0, 1));
    session.signIn(visit);
    jasmine.clock().tick(SESSION_MINUTES * 60 * 1000 + 1);
    expect(session.current()).toBeNull();
    expect(session.signOutNotice()).toBe('expired');
  });

  it('starts over from an SMS link, keeping its Consent ID', () => {
    session.signIn(visit);
    session.openLink('CN-2');
    expect(session.current()).toBeNull();
    expect(session.linkConsentId()).toBe('CN-2');
    expect(sessionStorage.getItem('consent-ui.linkConsentId')).toBe('"CN-2"');
  });

  it('signs out to the first screen with a notice', () => {
    session.signIn(visit);
    session.signOut('signedOut');
    expect(session.current()).toBeNull();
    expect(session.isSignedIn()).toBeFalse();
    expect(session.signOutNotice()).toBe('signedOut');
    expect(sessionStorage.getItem('consent-ui.session')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/self']);
  });
});
