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

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { ConsentStore } from './core/consent-store.service';
import { I18nService, UI_LANGUAGES } from './core/i18n/i18n.service';
import { SessionService } from './core/session/session.service';

@Component({
  selector: 'app-self-layout',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './self-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** The shell of the patient pages (under /self): header with language switch, help and sign-out footer. */
export class SelfLayout {
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly session = inject(SessionService);
  private readonly store = inject(ConsentStore);
  protected readonly languages = UI_LANGUAGES;

  protected signOut(): void {
    this.store.clear();
    this.session.signOut('signedOut');
  }
}
