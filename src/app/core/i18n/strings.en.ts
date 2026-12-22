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

/**
 * English UI text. Every other language file must have exactly these keys
 * (the compiler checks it); a missing translation is a build error, not a
 * blank screen. `{name}` placeholders are filled by I18nService.t().
 *
 * Write for someone reading on a phone, maybe in a second language: short
 * sentences, everyday words, no legal or technical terms.
 */
export const EN = {
  'app.title': 'My consent',
  'app.org': 'AMRIT · Piramal Swasthya',
  'nav.help': 'Help',
  'nav.signOut': 'Sign out',
  'lang.label': 'Language',
  'footer.privacy': 'We use the details you enter here only to find your consent.',

  'identity.heading': 'See or withdraw your consent',
  'identity.intro':
    'Enter the Consent ID from the SMS we sent you and your mobile number. We will send a one-time password (OTP) to that number.',
  'identity.consentId': 'Consent ID',
  'identity.consentIdHint': 'It is in the SMS. For example: CN-2026-000123',
  'identity.mobile': 'Mobile number',
  'identity.mobileHint': 'The number you gave at the health facility',
  'identity.submit': 'Send OTP',
  'identity.errConsentId': 'Enter the Consent ID as it is written in the SMS.',
  'identity.errMobile': 'Enter a 10-digit mobile number.',
  'identity.noSms': 'No SMS? Get help',

  'notice.expired': 'You were signed out because the session ended. Please sign in again.',
  'notice.signedOut': 'You have signed out.',

  'otp.heading': 'Enter the OTP',
  'otp.sent':
    'If these details match our records, we have sent a 6-digit OTP by SMS to the mobile number linked to this consent.',
  'otp.label': 'OTP',
  'otp.submit': 'Verify',
  'otp.resend': 'Send OTP again',
  'otp.resendIn': 'You can ask for a new OTP in {seconds} seconds',
  'otp.resent': 'We have sent a new OTP.',
  'otp.change': 'Change Consent ID or mobile number',
  'otp.errFormat': 'Enter the 6-digit OTP.',

  'error.OTP_INVALID': 'That OTP is not correct.',
  'error.attemptsLeft': 'Tries left: {count}.',
  'error.OTP_EXPIRED': 'This OTP has expired. Ask for a new one.',
  'error.TOO_MANY_ATTEMPTS': 'Too many wrong tries. Please wait a while, then start again.',
  'error.TOO_MANY_REQUESTS': 'Too many requests. Please try again in a few minutes.',
  'error.SESSION_EXPIRED': 'Your session has ended. Please sign in again.',
  'error.NOT_WITHDRAWABLE': 'This consent cannot be withdrawn.',
  'error.ALREADY_WITHDRAWN': 'This consent has already been withdrawn.',
  'error.NETWORK': 'No internet connection. Check your connection and try again.',
  'error.UNKNOWN': 'Something went wrong. Please try again.',

  'details.heading': 'Your consent',
  'details.loading': 'Loading your consent…',
  'details.retry': 'Try again',
  'details.consentId': 'Consent ID',
  'details.name': 'Name',
  'details.givenOn': 'Given on',
  'details.facility': 'Health facility',
  'details.givenBy': 'Given by',
  'details.self': 'You',
  'details.representative': '{name} ({relation}), on your behalf',
  'details.purposesHeading': 'What you agreed to',
  'details.purposesIntro':
    'You can withdraw any item marked “Can be withdrawn”. This stops your data being used for it from now on.',
  'details.aboutHeading': 'About your data',
  'details.dataItems': 'What data we collect',
  'details.retention': 'How long we keep it',
  'details.recipients': 'Who we share it with',
  'details.withdrawalInfo': 'Other ways to withdraw',
  'details.listen': 'Listen to the consent message',
  'details.withdrawn': 'You have withdrawn consent for “{name}”. We have sent you an SMS to confirm.',
  'details.withdrawnNoSms': 'You have withdrawn consent for “{name}”.',

  'status.ACTIVE': 'Active',
  'status.WITHDRAWN': 'Withdrawn',
  'status.EXPIRED': 'Ended',

  'purpose.required': 'Needed for your care. Cannot be withdrawn.',
  'purpose.canWithdraw': 'Can be withdrawn',
  'purpose.legalBasis': 'Reason we may use it: {basis}',
  'purpose.validUntil': 'Valid until {date}',
  'purpose.withdrawnOn': 'Withdrawn on {date}',
  'purpose.endedOn': 'Ended on {date}',
  'purpose.withdraw': 'Withdraw',
  'purpose.giveAgain': 'To give this consent again, ask staff at your next visit.',

  'withdraw.heading': 'Withdraw consent',
  'withdraw.for': 'You are withdrawing your consent for:',
  'withdraw.effectsHeading': 'What happens next',
  'withdraw.effectStop': 'We stop using your data for this from now on.',
  'withdraw.effectCare': 'Your treatment and your other consents do not change.',
  'withdraw.effectPast': 'Use of your data before today is not undone.',
  'withdraw.effectAgain': 'You can give consent again at any visit.',
  'withdraw.reasonLabel': 'Why are you withdrawing? (optional)',
  'withdraw.reason.NO_LONGER_WANT': 'I no longer want my data used for this',
  'withdraw.reason.PRIVACY_CONCERN': 'I am worried about my privacy',
  'withdraw.reason.NOT_EXPLAINED': 'It was not explained to me properly',
  'withdraw.reason.OTHER': 'Another reason',
  'withdraw.otherLabel': 'Tell us more (optional)',
  'withdraw.confirm': 'Yes, withdraw',
  'withdraw.cancel': 'No, keep my consent',
  'withdraw.notAvailable': 'This item cannot be withdrawn here.',

  'help.heading': 'Help',
  'help.back': 'Back',
  'help.grievanceHeading': 'Questions or complaints',
  'help.grievanceIntro': 'Contact the grievance officer. Tell them your Consent ID.',
  'help.officer': 'Grievance officer',
  'help.phone': 'Phone',
  'help.email': 'Email',
  'help.address': 'Address',
  'help.hours': 'Hours',
  'help.noContact': 'Ask staff at your health facility for the grievance officer’s contact details.',
  'help.offlineHeading': 'Withdraw without this website',
  'help.offline': 'You can also ask staff at any visit to withdraw your consent.',
  'help.lostSmsHeading': 'Lost the SMS?',
  'help.lostSms': 'Staff at the health facility can tell you your Consent ID and send the SMS again.',
  'help.rightsHeading': 'Your rights',
  'help.rights':
    'Under the Digital Personal Data Protection Act, 2023, you can see what you agreed to, withdraw your consent as easily as you gave it, and complain to the grievance officer. If you are not happy with their reply, you can complain to the Data Protection Board of India.',
} as const;

export type StringKey = keyof typeof EN;
export type Strings = Record<StringKey, string>;
