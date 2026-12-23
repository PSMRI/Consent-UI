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

import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

import { ConsentApi } from './api/consent-api';
import { ConsentApiError, type PublicConsent } from './api/consent.models';
import { consentIdFromUrl, LOCATION_SEARCH } from './consent-id';

export type PortalStep = 'phone' | 'otp' | 'consent';

/** Why the beneficiary is back at the number step. */
export type PortalNotice = 'expired' | 'otpExpired' | 'signedOut';

/** Seconds before "Send OTP again" is offered. */
export const RESEND_SECONDS = 30;

/**
 * The portal's state: number -> OTP -> the consent. The challenge and the view token live
 * in memory only (never storage, cookies or the URL), so reloading the tab means verifying
 * again. The consent ID comes from the SMS link.
 */
@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly api = inject(ConsentApi);
  private readonly document = inject(DOCUMENT);

  /** From the link; null when the link is not valid (then no API is called). */
  readonly consentId = consentIdFromUrl(inject(LOCATION_SEARCH));

  private readonly stepState = signal<PortalStep>('phone');
  private readonly phoneState = signal('');
  private readonly resendAtState = signal(0);
  private readonly consentState = signal<PublicConsent | null>(null);
  private readonly noticeState = signal<PortalNotice | null>(null);

  readonly step = this.stepState.asReadonly();
  /** The number typed, kept so "Change mobile number" can show it again. */
  readonly phone = this.phoneState.asReadonly();
  /** Epoch ms after which "Send OTP again" is offered. */
  readonly resendAt = this.resendAtState.asReadonly();
  readonly consent = this.consentState.asReadonly();
  /** When the consent was last downloaded, for the "Downloaded on" line of the PDF. */
  readonly downloadedAt = signal(new Date().toISOString());
  readonly notice = this.noticeState.asReadonly();
  /** Help is open instead of the current step. */
  readonly showHelp = signal(false);

  private challengeId: string | null = null;
  private viewToken: string | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  /** P1. Moves to the OTP step; the answer is the same whether or not the number matched. */
  async sendOtp(phone: string): Promise<void> {
    const consentId = this.requireConsentId();
    const challenge = await this.api.sendOtp(consentId, phone);
    this.challengeId = challenge.challengeId;
    this.phoneState.set(phone);
    this.resendAtState.set(Date.now() + RESEND_SECONDS * 1000);
    this.noticeState.set(null);
    this.go('otp');
  }

  /** P1 again, for the same number: a new challenge replaces the old one. */
  async resendOtp(): Promise<void> {
    await this.sendOtp(this.phoneState());
  }

  /**
   * P2 then P3: verifies the OTP, then reads the consent with the view token. An expired
   * challenge goes back to the number step; other errors are thrown for the OTP step to show.
   */
  async verifyOtp(otp: string): Promise<void> {
    const consentId = this.requireConsentId();
    if (!this.challengeId && !this.viewToken) {
      this.backToPhone('otpExpired');
      return;
    }
    try {
      // Already verified but P3 failed (e.g. no network): only P3 is tried again.
      if (!this.viewToken && this.challengeId) {
        const { viewToken, expiresInSeconds } = await this.api.verifyOtp(consentId, this.challengeId, otp);
        this.challengeId = null;
        this.viewToken = viewToken;
        this.startExpiry(expiresInSeconds);
      }
      this.consentState.set(await this.api.getConsent(consentId, this.viewToken as string));
      this.go('consent');
    } catch (error) {
      if (error instanceof ConsentApiError && error.code === 'OTP_EXPIRED') {
        this.backToPhone('otpExpired');
        return;
      }
      if (error instanceof ConsentApiError && error.code === 'UNAUTHENTICATED') {
        this.backToPhone('expired');
        return;
      }
      throw error;
    }
  }

  /** Back to the number step, the number kept; the challenge and any token are dropped. */
  backToPhone(notice: PortalNotice | null = null): void {
    this.clearSecrets();
    this.consentState.set(null);
    this.noticeState.set(notice);
    this.go('phone');
  }

  dismissNotice(): void {
    this.noticeState.set(null);
  }

  private requireConsentId(): string {
    if (!this.consentId) {
      throw new ConsentApiError('LINK_INVALID');
    }
    return this.consentId;
  }

  /** After the token's lifetime the consent is closed, as P3 would refuse it (401). */
  private startExpiry(seconds: number): void {
    this.clearTimer();
    this.expiryTimer = setTimeout(() => this.backToPhone('expired'), Math.max(1, seconds) * 1000);
  }

  private clearSecrets(): void {
    this.challengeId = null;
    this.viewToken = null;
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.expiryTimer) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }

  private go(step: PortalStep): void {
    this.showHelp.set(false);
    this.stepState.set(step);
    this.document.defaultView?.scrollTo?.(0, 0);
  }

  /**
   * Downloads the consent as MMU-UI downloads its case sheet: the browser's print window, where the
   * beneficiary picks "Save as PDF". The browser draws the text, so Hindi and Assamese come out right
   * with no fonts to ship. For the moment of printing the title, which becomes the file name, is the
   * consent ID only: never the phone or the token.
   */
  download(): void {
    const consent = this.consentState();
    const view = this.document.defaultView;
    if (!consent || !view) {
      return;
    }
    this.downloadedAt.set(new Date().toISOString());
    const title = this.document.title;
    this.document.title = `Consent-${consent.consentId}`;
    view.addEventListener('afterprint', () => (this.document.title = title), { once: true });
    view.print();
  }
}
