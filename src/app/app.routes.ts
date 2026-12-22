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

import type { Routes, UrlMatchResult, UrlSegment } from '@angular/router';

import { CONSENT_ID_PATTERN } from '@/shared/forms';

import { pendingOtpGuard, signedInGuard, signedOutGuard } from './core/session/session.guards';

/**
 * The link in the consent SMS, /consent/<consentId>, keeps the Consent ID for /self.
 * The beneficiary adds their mobile number and the OTP sent to it, then sees every
 * consent of that patient at /self/consents, opens one at /self/consents/<id>, and
 * withdraws a purpose at /self/withdraw/<purposeCode>.
 */
/** Top-level paths that are pages, never a Consent ID. */
const RESERVED = new Set(['self', 'consent', 'help', 'otp', 'consents', 'withdraw']);

/** Matches one path segment that looks like a Consent ID, as consentId. */
export function consentIdOnly(segments: UrlSegment[]): UrlMatchResult | null {
  const [segment] = segments;
  if (segments.length !== 1 || RESERVED.has(segment.path) || !CONSENT_ID_PATTERN.test(segment.path)) {
    return null;
  }
  return { consumed: segments, posParams: { consentId: segment } };
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'self' },
  {
    path: 'self',
    title: 'My consent · AMRIT',
    loadComponent: () => import('./self-layout').then((m) => m.SelfLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [signedOutGuard],
        loadComponent: () => import('./pages/identify/identify.page').then((m) => m.IdentifyPage),
      },
      {
        path: 'otp',
        canActivate: [pendingOtpGuard],
        loadComponent: () => import('./pages/otp/otp.page').then((m) => m.OtpPage),
      },
      {
        path: 'consents',
        canActivate: [signedInGuard],
        loadComponent: () => import('./pages/history/history.page').then((m) => m.HistoryPage),
      },
      {
        path: 'consents/:consentId',
        canActivate: [signedInGuard],
        loadComponent: () => import('./pages/consent-details/consent-details.page').then((m) => m.ConsentDetailsPage),
      },
      {
        path: 'withdraw/:purposeCode',
        canActivate: [signedInGuard],
        loadComponent: () => import('./pages/withdraw/withdraw.page').then((m) => m.WithdrawPage),
      },
      // The address before consent history, e.g. in a bookmark.
      { path: 'consent', redirectTo: 'consents' },
      {
        path: 'help',
        loadComponent: () => import('./pages/help/help.page').then((m) => m.HelpPage),
      },
    ],
  },
  {
    // The link in the consent SMS when the app is served at the host root: /consent/<consentId>.
    path: 'consent',
    title: 'My consent · AMRIT',
    loadComponent: () => import('./self-layout').then((m) => m.SelfLayout),
    children: [
      { path: ':consentId', loadComponent: () => import('./pages/link/link.page').then((m) => m.LinkPage) },
      { path: '', pathMatch: 'full', redirectTo: '/self' },
    ],
  },
  {
    // The same link when the app is served under /consent/ (base href): the path is just <consentId>.
    matcher: consentIdOnly,
    title: 'My consent · AMRIT',
    loadComponent: () => import('./pages/link/link.page').then((m) => m.LinkPage),
  },
  { path: '**', redirectTo: 'self' },
];
