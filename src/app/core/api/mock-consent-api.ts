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

import { Injectable } from '@angular/core';

import { ConsentApi } from './consent-api';
import {
  ConsentApiError,
  type ConsentPurpose,
  type ConsentRecord,
  type SendOtpRequest,
  type SendOtpResponse,
  type VerifyOtpRequest,
  type VerifyOtpResponse,
  type WithdrawRequest,
  type WithdrawResponse,
} from './consent.models';

/** The OTP the mock accepts. */
export const MOCK_OTP = '123456';
/** An OTP the mock treats as expired, to see that message. */
export const MOCK_EXPIRED_OTP = '000000';
/** A Consent ID the mock rate-limits, to see that message. */
export const MOCK_RATE_LIMITED_ID = 'CN-LIMIT';
export const MOCK_WRONG_OTP_TRIES = 3;

const MOCK_TOKEN = 'mock-session-token';
const DAY_MS = 24 * 60 * 60 * 1000;

type Lang = 'en' | 'hi';

interface PurposeSeed {
  purposeCode: string;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  legalBasis: Record<Lang, string>;
  isMandatory: boolean;
  isWithdrawable: boolean;
  status: ConsentPurpose['status'];
  validDays: number | null;
  withdrawnDaysAgo: number | null;
}

const PURPOSES: PurposeSeed[] = [
  {
    purposeCode: 'TREATMENT',
    name: { en: 'Treatment and care', hi: 'इलाज और देखभाल' },
    description: {
      en: 'Your health records are used by the staff treating you.',
      hi: 'आपका इलाज करने वाले कर्मचारी आपके स्वास्थ्य रिकॉर्ड का उपयोग करते हैं।',
    },
    legalBasis: { en: 'Medical treatment', hi: 'चिकित्सा उपचार' },
    isMandatory: true,
    isWithdrawable: false,
    status: 'ACTIVE',
    validDays: null,
    withdrawnDaysAgo: null,
  },
  {
    purposeCode: 'ABHA_LINK',
    name: { en: 'Link records to your ABHA', hi: 'रिकॉर्ड को आपके ABHA से जोड़ना' },
    description: {
      en: 'Your visit records are linked to your ABHA number so other facilities can see them when you allow it.',
      hi: 'आपके विज़िट रिकॉर्ड आपके ABHA नंबर से जोड़े जाते हैं, ताकि आपकी अनुमति से दूसरी स्वास्थ्य सुविधाएँ उन्हें देख सकें।',
    },
    legalBasis: { en: 'Consent', hi: 'सहमति' },
    isMandatory: false,
    isWithdrawable: true,
    status: 'ACTIVE',
    validDays: 3 * 365,
    withdrawnDaysAgo: null,
  },
  {
    purposeCode: 'FOLLOW_UP',
    name: { en: 'Reminders by SMS and phone', hi: 'SMS और फ़ोन से रिमाइंडर' },
    description: {
      en: 'We use your mobile number to remind you about follow-up visits and medicines.',
      hi: 'हम आपके मोबाइल नंबर का उपयोग फ़ॉलो-अप विज़िट और दवाइयों की याद दिलाने के लिए करते हैं।',
    },
    legalBasis: { en: 'Consent', hi: 'सहमति' },
    isMandatory: false,
    isWithdrawable: true,
    status: 'ACTIVE',
    validDays: 365,
    withdrawnDaysAgo: null,
  },
  {
    purposeCode: 'RESEARCH',
    name: { en: 'Anonymised public health research', hi: 'गुमनाम सार्वजनिक स्वास्थ्य अनुसंधान' },
    description: {
      en: 'Your data, with name and contact details removed, is used to study health in your area.',
      hi: 'आपका डेटा, नाम और संपर्क विवरण हटाकर, आपके क्षेत्र के स्वास्थ्य के अध्ययन में उपयोग होता है।',
    },
    legalBasis: { en: 'Consent', hi: 'सहमति' },
    isMandatory: false,
    isWithdrawable: true,
    status: 'WITHDRAWN',
    validDays: null,
    withdrawnDaysAgo: 12,
  },
  {
    purposeCode: 'SCHEMES',
    name: { en: 'Check eligibility for health schemes', hi: 'स्वास्थ्य योजनाओं के लिए पात्रता जाँच' },
    description: {
      en: 'Your details are checked against government health schemes you may qualify for.',
      hi: 'आपके विवरण की जाँच उन सरकारी स्वास्थ्य योजनाओं से की जाती है जिनके आप पात्र हो सकते हैं।',
    },
    legalBasis: { en: 'Consent', hi: 'सहमति' },
    isMandatory: false,
    isWithdrawable: true,
    status: 'EXPIRED',
    validDays: 30,
    withdrawnDaysAgo: null,
  },
];

const MESSAGE: Record<Lang, Omit<ConsentRecord['message'], 'audioUrl'>> = {
  en: {
    body: 'We ask for your consent to use your health information for the purposes below. You can withdraw any consent that is not needed for your treatment.',
    dataItems: 'Name, age, gender, phone number, address, and your visit and health records.',
    retention: '5 years after your last visit, or longer if the law requires it.',
    recipients: 'The facility treating you and the health department. Never sold.',
    withdrawalInfo: 'Ask staff at any visit, or call the grievance officer.',
  },
  hi: {
    body: 'नीचे दिए गए उद्देश्यों के लिए आपकी स्वास्थ्य जानकारी का उपयोग करने के लिए हम आपकी सहमति माँगते हैं। जो सहमति आपके इलाज के लिए ज़रूरी नहीं है, उसे आप वापस ले सकते हैं।',
    dataItems: 'नाम, उम्र, लिंग, फ़ोन नंबर, पता, और आपकी विज़िट व स्वास्थ्य रिकॉर्ड।',
    retention: 'आपकी आखिरी विज़िट के 5 साल बाद तक, या कानून के अनुसार उससे अधिक।',
    recipients: 'आपका इलाज करने वाली स्वास्थ्य सुविधा और स्वास्थ्य विभाग। कभी बेचा नहीं जाता।',
    withdrawalInfo: 'किसी भी विज़िट पर कर्मचारियों से कहें, या शिकायत अधिकारी को फ़ोन करें।',
  },
};

/**
 * An in-browser stand-in for the consent API, for building and demoing the UI
 * before the backend exists. Any Consent ID and 10-digit mobile number work;
 * the OTP is MOCK_OTP. State lives in memory and resets on reload.
 */
@Injectable()
export class MockConsentApi extends ConsentApi {
  /** Simulated network delay, in milliseconds. Tests set it to 0. */
  delayMs = 500;

  private readonly createdAt = Date.now();
  private consentId = 'CN-2026-000123';
  private wrongTriesLeft = MOCK_WRONG_OTP_TRIES;
  private readonly overrides = new Map<string, { status: ConsentPurpose['status']; withdrawnAt: string }>();

  async sendOtp(request: SendOtpRequest): Promise<SendOtpResponse> {
    await this.wait();
    if (request.consentId.toUpperCase() === MOCK_RATE_LIMITED_ID) {
      throw new ConsentApiError('TOO_MANY_REQUESTS');
    }
    this.consentId = request.consentId.toUpperCase();
    this.wrongTriesLeft = MOCK_WRONG_OTP_TRIES;
    return { otpRef: 'mock-otp-ref', expiresInSeconds: 300, resendAfterSeconds: 30 };
  }

  async verifyOtp(request: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    await this.wait();
    if (this.wrongTriesLeft <= 0) {
      throw new ConsentApiError('TOO_MANY_ATTEMPTS');
    }
    if (request.otp === MOCK_EXPIRED_OTP) {
      throw new ConsentApiError('OTP_EXPIRED');
    }
    if (request.otp !== MOCK_OTP) {
      this.wrongTriesLeft -= 1;
      if (this.wrongTriesLeft <= 0) {
        throw new ConsentApiError('TOO_MANY_ATTEMPTS');
      }
      throw new ConsentApiError('OTP_INVALID', this.wrongTriesLeft);
    }
    return { sessionToken: MOCK_TOKEN, expiresInSeconds: 15 * 60 };
  }

  async getRecord(sessionToken: string, languageCode: string): Promise<ConsentRecord> {
    await this.wait();
    this.checkToken(sessionToken);
    return this.record(languageCode);
  }

  async withdraw(sessionToken: string, request: WithdrawRequest): Promise<WithdrawResponse> {
    await this.wait();
    this.checkToken(sessionToken);
    const purpose = this.record(request.languageCode).purposes.find((p) => p.purposeCode === request.purposeCode);
    if (!purpose || !purpose.isWithdrawable) {
      throw new ConsentApiError('NOT_WITHDRAWABLE');
    }
    if (purpose.status !== 'ACTIVE') {
      throw new ConsentApiError('ALREADY_WITHDRAWN');
    }
    this.overrides.set(purpose.purposeCode, { status: 'WITHDRAWN', withdrawnAt: new Date().toISOString() });
    return { record: this.record(request.languageCode), smsSent: true };
  }

  private checkToken(sessionToken: string): void {
    if (sessionToken !== MOCK_TOKEN) {
      throw new ConsentApiError('SESSION_EXPIRED');
    }
  }

  private record(languageCode: string): ConsentRecord {
    const lang: Lang = languageCode === 'hi' ? 'hi' : 'en';
    const givenAt = this.createdAt - 40 * DAY_MS;
    return {
      consentId: this.consentId,
      beneficiaryName: 'R*** K***',
      mobileMasked: '******3210',
      facilityName: lang === 'hi' ? 'प्राथमिक स्वास्थ्य केंद्र, रामपुर' : 'Primary Health Centre, Rampur',
      projectName: 'HWC',
      givenAt: new Date(givenAt).toISOString(),
      givenBy: 'SELF',
      representativeName: null,
      representativeRelation: null,
      languageCode: lang,
      message: { ...MESSAGE[lang], audioUrl: null },
      purposes: PURPOSES.map((seed) => {
        const override = this.overrides.get(seed.purposeCode);
        const withdrawnAt =
          seed.withdrawnDaysAgo === null
            ? null
            : new Date(this.createdAt - seed.withdrawnDaysAgo * DAY_MS).toISOString();
        return {
          purposeCode: seed.purposeCode,
          name: seed.name[lang],
          description: seed.description[lang],
          legalBasis: seed.legalBasis[lang],
          isMandatory: seed.isMandatory,
          isWithdrawable: seed.isWithdrawable,
          status: override?.status ?? seed.status,
          validUntil: seed.validDays === null ? null : new Date(givenAt + seed.validDays * DAY_MS).toISOString(),
          withdrawnAt: override?.withdrawnAt ?? withdrawnAt,
        };
      }),
      grievance: {
        officerName: lang === 'hi' ? 'शिकायत अधिकारी, PSMRI' : 'Grievance Officer, PSMRI',
        phone: '1800-000-0000',
        email: 'grievance@example.org',
        address: '',
        officeHours: lang === 'hi' ? 'सोम–शनि, सुबह 10 से शाम 6' : 'Mon–Sat, 10 am to 6 pm',
      },
    };
  }

  private wait(): Promise<void> {
    return this.delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, this.delayMs)) : Promise.resolve();
  }
}
