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
import { effect, inject, Injectable, signal } from '@angular/core';

import type { ConsentErrorCode } from '../api/consent.models';

import { EN, type StringKey, type Strings } from './strings.en';
import { AS } from './strings.as';
import { HI } from './strings.hi';

export interface UiLanguage {
  code: string;
  nativeName: string;
}

/**
 * Languages the app's own text is written in. To add one, write a
 * strings.<code>.ts with every key and list it here and in DICTIONARIES.
 * The consent message and purpose texts come from the server in the chosen
 * language (Admin-UI publishes them per language).
 */
export const UI_LANGUAGES: UiLanguage[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी' },
  { code: 'as', nativeName: 'অসমীয়া' },
];

const DICTIONARIES: Record<string, Strings> = { en: EN, hi: HI, as: AS };
export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_STORAGE_KEY = 'consent-ui.lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal(this.initialLanguage());

  /** The chosen language code. */
  readonly lang = this.current.asReadonly();

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.current();
    });
  }

  setLang(code: string): void {
    if (!DICTIONARIES[code]) {
      return;
    }
    this.current.set(code);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    } catch {
      // Private browsing can refuse storage; the choice then lasts this visit only.
    }
  }

  /**
   * The text for `key` in the chosen language, with `{name}` placeholders
   * filled from `params`. Reads the language signal, so templates update
   * when it changes.
   */
  readonly t = (key: StringKey, params?: Record<string, string | number>): string => {
    const text = DICTIONARIES[this.current()]?.[key] ?? EN[key];
    return params ? text.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match)) : text;
  };

  /** The text for `key` when the dictionary has it (e.g. a mode the server added later), else `fallback`. */
  readonly optional = (key: string, fallback: string): string => (key in EN ? this.t(key as StringKey) : fallback);

  /** A language's name in the chosen language, e.g. "Hindi" or "हिन्दी". */
  readonly languageName = (code: string): string => {
    try {
      return new Intl.DisplayNames([this.current()], { type: 'language' }).of(code) ?? code;
    } catch {
      return code;
    }
  };

  /** The message for an error code. */
  readonly error = (code: ConsentErrorCode): string => this.t(`error.${code}`);

  /** A date in India time, in the chosen language, e.g. "18 Dec 2026". */
  readonly date = (iso: string | null): string => this.format(iso, { dateStyle: 'medium' });

  /** A date and time in India time (the server sends UTC), e.g. "22 Dec 2026, 11:00 am". */
  readonly dateTime = (iso: string | null): string => this.format(iso, { dateStyle: 'medium', timeStyle: 'short' });

  private format(iso: string | null, options: Intl.DateTimeFormatOptions): string {
    if (!iso) {
      return '';
    }
    const value = new Date(iso);
    if (Number.isNaN(value.getTime())) {
      return '';
    }
    return new Intl.DateTimeFormat(`${this.current()}-IN`, { ...options, timeZone: 'Asia/Kolkata' }).format(value);
  }

  private initialLanguage(): string {
    const fromUrl = new URLSearchParams(this.document.location?.search ?? '').get('lang');
    if (fromUrl && DICTIONARIES[fromUrl]) {
      return fromUrl;
    }
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved && DICTIONARIES[saved]) {
        return saved;
      }
    } catch {
      // Storage unavailable: fall through.
    }
    const browser = (this.document.defaultView?.navigator.language ?? '').slice(0, 2);
    return DICTIONARIES[browser] ? browser : DEFAULT_LANGUAGE;
  }
}
