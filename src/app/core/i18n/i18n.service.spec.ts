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

import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CONSENT_ERROR_CODES } from '../api/consent.models';
import { I18nService, LANGUAGE_STORAGE_KEY } from './i18n.service';
import { EN } from './strings.en';
import { AS } from './strings.as';
import { HI } from './strings.hi';

describe('I18nService', () => {
  let i18n: I18nService;

  beforeEach(() => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    i18n = TestBed.inject(I18nService);
  });

  it('has a Hindi and an Assamese text for every English key, with the same placeholders', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(EN) as (keyof typeof EN)[]) {
      for (const [name, strings] of [
        ['hi', HI],
        ['as', AS],
      ] as const) {
        expect(strings[key]).withContext(`${name} ${key}`).toBeTruthy();
        expect(placeholders(strings[key])).withContext(`${name} ${key}`).toEqual(placeholders(EN[key]));
      }
    }
  });

  it('has a message for every API error code', () => {
    for (const code of CONSENT_ERROR_CODES) {
      expect(EN[`error.${code}`]).withContext(code).toBeTruthy();
    }
  });

  it('fills placeholders', () => {
    expect(i18n.t('otp.resendIn', { seconds: 12 })).toBe('You can ask for a new OTP in 12 seconds');
  });

  it('switches language, remembers it and sets the page language', () => {
    i18n.setLang('hi');
    expect(i18n.t('app.title')).toBe('सहमति का विवरण');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('hi');
  });

  it('ignores a language it has no text for', () => {
    i18n.setLang('xx');
    expect(i18n.lang()).toBe('en');
  });

  it('gives the message for an error code', () => {
    expect(i18n.error('OTP_INVALID')).toBe('The OTP is wrong, or the number does not match our records.');
  });

  it('shows dates and times in India time', () => {
    expect(i18n.dateTime('2026-12-22T05:30:00Z')).toContain('11:00');
  });

  it('formats dates and treats bad ones as blank', () => {
    expect(i18n.date('2026-12-18T10:00:00Z')).toContain('2026');
    expect(i18n.date('not a date')).toBe('');
    expect(i18n.date(null)).toBe('');
  });
});
