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

import { ConsentApiError } from './api/consent.models';
import { MOCK_CONSENT_ID, MOCK_OTP, MOCK_SMS_PHONE, type MockConsentApi } from './api/mock-consent-api';
import { PortalService } from './portal.service';
import { instantMockApi, testProviders } from '../testing';

describe('PortalService', () => {
  let api: MockConsentApi;
  let portal: PortalService;

  function setUp(search = `?${MOCK_CONSENT_ID}`): void {
    api = instantMockApi();
    TestBed.configureTestingModule({ providers: testProviders(api, search) });
    portal = TestBed.inject(PortalService);
  }

  it('reads the consent ID from the link', () => {
    setUp();
    expect(portal.consentId).toBe(MOCK_CONSENT_ID);
    expect(portal.step()).toBe('phone');
  });

  it('calls no API when the link is not valid', async () => {
    setUp('?not-an-id');
    const send = spyOn(api, 'sendOtp').and.callThrough();
    expect(portal.consentId).toBeNull();
    await expectAsync(portal.sendOtp(MOCK_SMS_PHONE)).toBeRejectedWith(jasmine.any(ConsentApiError));
    expect(send).not.toHaveBeenCalled();
  });

  it('goes number -> OTP -> consent, keeping the challenge and token out of storage and the URL', async () => {
    setUp();
    sessionStorage.clear();
    const keysBefore = Object.keys(localStorage).sort();
    const urlBefore = location.href;
    await portal.sendOtp(MOCK_SMS_PHONE);
    expect(portal.step()).toBe('otp');
    await portal.verifyOtp(MOCK_OTP);
    expect(portal.step()).toBe('consent');
    expect(portal.consent()?.consentId).toBe(MOCK_CONSENT_ID);
    expect(sessionStorage.length).toBe(0);
    expect(Object.keys(localStorage).sort()).toEqual(keysBefore);
    expect(location.href).toBe(urlBefore);
  });

  it('retries only P3 when the OTP was verified but reading the consent failed', async () => {
    setUp();
    await portal.sendOtp(MOCK_SMS_PHONE);
    const getConsent = spyOn(api, 'getConsent').and.rejectWith(new ConsentApiError('NETWORK'));
    await expectAsync(portal.verifyOtp(MOCK_OTP)).toBeRejected();
    expect(portal.step()).toBe('otp');
    const verify = spyOn(api, 'verifyOtp').and.callThrough();
    getConsent.and.callThrough();
    await portal.verifyOtp(MOCK_OTP);
    expect(verify).not.toHaveBeenCalled();
    expect(portal.step()).toBe('consent');
  });

  it('sends an expired OTP back to the number step', async () => {
    setUp();
    await portal.sendOtp(MOCK_SMS_PHONE);
    await portal.verifyOtp('000000');
    expect(portal.step()).toBe('phone');
    expect(portal.notice()).toBe('otpExpired');
    expect(portal.phone()).toBe(MOCK_SMS_PHONE);
  });

  it('goes back to the number step when P3 says the token ended (401)', async () => {
    setUp();
    await portal.sendOtp(MOCK_SMS_PHONE);
    spyOn(api, 'getConsent').and.rejectWith(new ConsentApiError('UNAUTHENTICATED'));
    await portal.verifyOtp(MOCK_OTP);
    expect(portal.step()).toBe('phone');
    expect(portal.notice()).toBe('expired');
  });

  it('closes the consent when the view token runs out', async () => {
    jasmine.clock().install();
    try {
      setUp();
      spyOn(api, 'verifyOtp').and.resolveTo({ viewToken: 'mock-token-x', expiresInSeconds: 900 });
      spyOn(api, 'getConsent').and.resolveTo({ consentId: MOCK_CONSENT_ID } as never);
      await portal.sendOtp(MOCK_SMS_PHONE);
      await portal.verifyOtp(MOCK_OTP);
      expect(portal.step()).toBe('consent');
      jasmine.clock().tick(900 * 1000);
      expect(portal.step()).toBe('phone');
      expect(portal.notice()).toBe('expired');
      expect(portal.consent()).toBeNull();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
