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
  'app.title': 'Consent details',
  'app.org': 'AMRIT · Piramal Swasthya',
  'nav.help': 'Help',
  'lang.label': 'Language',
  'footer.privacy': 'We use your mobile number only to check that this consent is yours.',

  'phone.heading': 'See your consent',
  'phone.intro':
    'Enter the mobile number the consent SMS was sent to. We will send a one-time password (OTP) to it, then show your consent.',
  'phone.label': 'Mobile number',
  'phone.hint': '10 digits, the number that got the consent SMS',
  'phone.submit': 'Send OTP',
  'phone.errFormat': 'Please check the number. Enter 10 digits.',
  'phone.noSms': 'No SMS? Get help',

  'notice.expired': 'Your time to see the consent has ended. Please verify again.',
  'notice.otpExpired': 'The OTP has expired. Please ask for a new one.',
  'notice.signedOut': 'You have closed your consent.',

  'otp.heading': 'Enter the OTP',
  'otp.sent': 'If this number matches our records, an OTP has been sent to it.',
  'otp.label': 'OTP (6 digits)',
  'otp.submit': 'Verify',
  'otp.resend': 'Send OTP again',
  'otp.resendIn': 'You can ask for a new OTP in {seconds} seconds',
  'otp.resent': 'If this number matches our records, a new OTP has been sent to it.',
  'otp.change': 'Change mobile number',
  'otp.errFormat': 'Enter the 6-digit OTP.',

  'error.LINK_INVALID': 'This link is not valid. Please check the SMS.',
  'error.VALIDATION_FAILED': 'Please check what you entered.',
  'error.OTP_INVALID': 'The OTP is wrong, or the number does not match our records.',
  'error.OTP_EXPIRED': 'The OTP has expired. Please ask for a new one.',
  'error.RATE_LIMITED': 'Too many attempts. Please try again after an hour.',
  'error.UNAUTHENTICATED': 'Your time to see the consent has ended. Please verify again.',
  'error.NOT_FOUND': 'We could not find this consent.',
  'error.DEPENDENCY_UNAVAILABLE': 'We could not send the OTP right now. Please try later.',
  'error.NETWORK': 'No internet connection. Check your connection and try again.',
  'error.UNKNOWN': 'Something went wrong. Please try again.',
  'error.reference': 'Reference for support: {id}',

  'consent.heading': 'Your consent',
  'consent.headingNamed': '{name} Consent',
  'consent.download': 'Download consent (PDF)',
  'consent.downloadedOn': 'Downloaded on {date}',
  'consent.withdraw': 'Withdraw consent',
  'consent.withdrawInfo':
    'Online withdrawal is not available yet. To withdraw your consent, ask staff at your next visit or contact the grievance officer (see Help).',
  'consent.id': 'Consent ID',
  'consent.givenOn': 'Given on',
  'consent.givenBy': 'Given by',
  'consent.type': 'Type',
  'consent.mode': 'How it was taken',
  'consent.language': 'Language',
  'consent.programme': 'Programme',
  'consent.project': 'Project {id}',
  'consent.smsTo': 'SMS sent to',
  'consent.withdrawalReason': 'Reason for withdrawal',
  'consent.purposesHeading': 'What you chose',
  'consent.noPurposes': 'No purposes are recorded in this consent.',
  'consent.change':
    'To change or withdraw your consent, ask staff at your next visit, or contact the grievance officer (see Help).',

  'party.SELF': 'You',
  'party.GUARDIAN': 'Your parent or guardian, on your behalf',

  'purpose.required': 'Needed for your care',
  'purpose.now': 'Now:',
  'purpose.changedLater': 'Changed later',
  'purpose.validUntil': 'Valid until {date}',
  'decision.GRANT': 'You agreed',
  'decision.DENY': 'You declined',

  'noticeText.heading': 'The notice you were shown',
  'noticeText.version': 'Version {version}, published {date}',
  'noticeText.dataItems': 'What data is collected',
  'noticeText.recipients': 'Who it is shared with',
  'noticeText.retention': 'How long it is kept',
  'noticeText.withdrawalInfo': 'How to withdraw',
  'noticeText.grievanceInfo': 'Questions or complaints',
  'noticeText.missing': 'The notice text for this consent is no longer stored.',

  'status.GRANTED': 'Given',
  'status.DENIED': 'Declined',
  'status.WITHDRAWN': 'Withdrawn',
  'status.EXPIRED': 'Ended',
  'status.RECONSENT_REQUIRED': 'Needs renewal',
  'status.SUPERSEDED': 'Replaced',

  'event.NEW': 'First consent',
  'event.UPDATE': 'Change to your consent',
  'event.RENEWAL': 'Renewal',
  'event.WITHDRAWAL': 'Withdrawal',
  'event.LEGACY': 'From a paper form',

  'mode.SELF_READ': 'You read it yourself',
  'mode.READ_ALOUD': 'Read out to you',
  'mode.WITNESSED': 'With a witness',
  'mode.SIGNATURE_PHOTO': 'Signed form',
  'mode.OTP': 'OTP on your phone',
  'mode.PAPER': 'Paper form',

  'help.heading': 'Help',
  'help.back': 'Back',
  'help.grievanceHeading': 'Questions or complaints',
  'help.noContact': 'Ask staff at your health facility for the grievance officer’s contact details.',
  'help.changeHeading': 'Change or withdraw your consent',
  'help.change': 'Ask staff at any visit to change or withdraw your consent.',
  'help.lostSmsHeading': 'Lost the SMS?',
  'help.lostSms':
    'You need the link from the consent SMS to open your consent here. If you lost it, ask staff at your health facility.',
  'help.rightsHeading': 'Your rights',
  'help.rights':
    'Under the Digital Personal Data Protection Act, 2023, you can see what you agreed to, withdraw your consent as easily as you gave it, and complain to the grievance officer. If you are not happy with their reply, you can complain to the Data Protection Board of India.',
} as const;

export type StringKey = keyof typeof EN;
export type Strings = Record<StringKey, string>;
