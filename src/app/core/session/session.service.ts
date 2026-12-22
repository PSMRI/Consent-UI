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

import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

/** An OTP has been sent; the beneficiary is on the OTP screen. */
export interface PendingOtp {
  challengeId: string;
  consentId: string;
  mobileNumber: string;
  maskedPhone: string;
  /** Epoch ms after which "Send OTP again" is allowed. */
  resendAt: number;
}

/** The OTP was verified: the beneficiary can see this patient's consents. */
export interface ConsentSession {
  /** The Consent ID from the SMS (or typed in). */
  consentId: string;
  beneficiaryRegId: number;
  /** The verified challenge, sent with a withdrawal. */
  challengeId: string;
  maskedPhone: string;
  /** Epoch ms. */
  expiresAt: number;
}

/** Why the beneficiary is back on the first screen; shown there once. */
export type SignOutNotice = 'expired' | 'signedOut';

/** How long the consents stay open after the OTP, since a phone may be shared. */
export const SESSION_MINUTES = 15;
/** Wait before "Send OTP again". */
export const RESEND_SECONDS = 30;

const PENDING_KEY = 'consent-ui.pendingOtp';
const SESSION_KEY = 'consent-ui.session';
const LINK_KEY = 'consent-ui.linkConsentId';

/**
 * Holds the Consent ID from the SMS link, the OTP step and the verified visit. All
 * live in sessionStorage, so a refresh keeps the beneficiary where they were but
 * closing the tab signs them out.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  private readonly link = signal<string | null>(read<string>(LINK_KEY));
  private readonly pending = signal<PendingOtp | null>(read<PendingOtp>(PENDING_KEY));
  private readonly session = signal<ConsentSession | null>(read<ConsentSession>(SESSION_KEY));
  private readonly notice = signal<SignOutNotice | null>(null);
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;

  /** The Consent ID the SMS link opened, to fill in on the first screen. */
  readonly linkConsentId = this.link.asReadonly();
  readonly pendingOtp = this.pending.asReadonly();
  readonly signOutNotice = this.notice.asReadonly();
  readonly isSignedIn = computed(() => this.session() !== null);

  constructor() {
    if (this.session() && !this.current()) {
      this.clearSession();
    }
    this.scheduleExpiry();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.expiryTimer));
  }

  /** The verified visit, or null when there is none or it has run out. */
  current(): ConsentSession | null {
    const current = this.session();
    return current && current.expiresAt > Date.now() ? current : null;
  }

  /** From the SMS link: starts over for that Consent ID. */
  openLink(consentId: string): void {
    this.clearOtp();
    this.clearSession();
    this.notice.set(null);
    this.link.set(consentId);
    write(LINK_KEY, consentId);
  }

  startOtp(pending: PendingOtp): void {
    this.pending.set(pending);
    write(PENDING_KEY, pending);
    this.notice.set(null);
  }

  clearOtp(): void {
    this.pending.set(null);
    write(PENDING_KEY, null);
  }

  signIn(visit: Omit<ConsentSession, 'expiresAt'>): void {
    this.clearOtp();
    const session = { ...visit, expiresAt: Date.now() + SESSION_MINUTES * 60 * 1000 };
    this.session.set(session);
    write(SESSION_KEY, session);
    this.notice.set(null);
    this.scheduleExpiry();
  }

  /** Ends the visit and returns to the first screen with `notice` shown there. */
  signOut(notice: SignOutNotice): void {
    this.clearOtp();
    this.clearSession();
    this.notice.set(notice);
    void this.router.navigate(['/self']);
  }

  dismissNotice(): void {
    this.notice.set(null);
  }

  private clearSession(): void {
    clearTimeout(this.expiryTimer);
    this.session.set(null);
    write(SESSION_KEY, null);
  }

  private scheduleExpiry(): void {
    clearTimeout(this.expiryTimer);
    const current = this.session();
    if (!current) {
      return;
    }
    const delay = Math.min(Math.max(current.expiresAt - Date.now(), 0), 2 ** 31 - 1);
    this.expiryTimer = setTimeout(() => this.signOut('expired'), delay);
  }
}

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    if (value === null) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Storage unavailable: state lasts until the page reloads.
  }
}
