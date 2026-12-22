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

import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

import { SessionService } from './session.service';

/** The OTP screen needs an OTP to have been asked for. */
export const pendingOtpGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.pendingOtp() ? true : inject(Router).createUrlTree(['/self']);
};

/** Consent screens need a live session. */
export const signedInGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  if (session.current()) {
    return true;
  }
  if (session.isSignedIn()) {
    // There was a session but it has run out.
    session.signOut('expired');
  }
  return inject(Router).createUrlTree(['/self']);
};

/** Someone already signed in goes straight to their consents. */
export const signedOutGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.current() ? inject(Router).createUrlTree(['/self/consents']) : true;
};
