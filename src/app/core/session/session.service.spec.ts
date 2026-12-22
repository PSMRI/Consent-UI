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
import { SessionService } from './session.service';

describe('SessionService', () => {
  let session: SessionService;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders() });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    session = TestBed.inject(SessionService);
  });

  it('keeps the OTP step until sign-in, then the session', () => {
    session.startOtp({ otpRef: 'r', consentId: 'CN-1', mobileNumber: '9876543210', resendAt: 0 });
    expect(session.pendingOtp()?.otpRef).toBe('r');
    session.signIn('tok', 60);
    expect(session.pendingOtp()).toBeNull();
    expect(session.token()).toBe('tok');
    expect(JSON.parse(sessionStorage.getItem('consent-ui.session') ?? '{}').token).toBe('tok');
  });

  it('gives no token once the session has expired', () => {
    session.signIn('tok', -1);
    expect(session.token()).toBeNull();
  });

  it('signs out to the first screen with a notice', () => {
    session.signIn('tok', 60);
    session.signOut('signedOut');
    expect(session.token()).toBeNull();
    expect(session.isSignedIn()).toBeFalse();
    expect(session.signOutNotice()).toBe('signedOut');
    expect(sessionStorage.getItem('consent-ui.session')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/']);
  });

  it('signs out on its own when the session runs out', () => {
    jasmine.clock().install();
    try {
      session.signIn('tok', 2);
      jasmine.clock().tick(2001);
      expect(session.signOutNotice()).toBe('expired');
      expect(session.isSignedIn()).toBeFalse();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
