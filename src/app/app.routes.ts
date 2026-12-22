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

import type { Routes } from '@angular/router';

import { pendingOtpGuard, signedInGuard, signedOutGuard } from './core/session/session.guards';

export const routes: Routes = [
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
    path: 'consent',
    canActivate: [signedInGuard],
    loadComponent: () => import('./pages/consent-details/consent-details.page').then((m) => m.ConsentDetailsPage),
  },
  {
    path: 'consent/withdraw/:purposeCode',
    canActivate: [signedInGuard],
    loadComponent: () => import('./pages/withdraw/withdraw.page').then((m) => m.WithdrawPage),
  },
  {
    path: 'help',
    loadComponent: () => import('./pages/help/help.page').then((m) => m.HelpPage),
  },
  { path: '**', redirectTo: '' },
];
