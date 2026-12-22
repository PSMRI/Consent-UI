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
    'Enter your mobile number. We will send a one-time password (OTP) to that number, then show all your consent details.',
  'identity.mobile': 'Mobile number',
  'identity.mobileHint': 'The number you gave at the health facility',
  'identity.submit': 'Send OTP',
  'identity.errMobile': 'Enter a 10-digit mobile number.',
  'identity.needLink':
    'Open the link in the SMS you got after giving consent. It brings you here to see your consent details.',
  'identity.noSms': 'No SMS? Get help',

  'notice.expired': 'You were signed out because the session ended. Please sign in again.',
  'notice.signedOut': 'You have signed out.',

  'otp.heading': 'Enter the OTP',
  'otp.sent': 'We have sent an OTP by SMS to {mobile}.',
  'otp.label': 'OTP',
  'otp.submit': 'Verify',
  'otp.resend': 'Send OTP again',
  'otp.resendIn': 'You can ask for a new OTP in {seconds} seconds',
  'otp.resent': 'We have sent a new OTP.',
  'otp.change': 'Change mobile number',
  'otp.errFormat': 'Enter the OTP from the SMS.',

  'link.opening': 'Opening your consent…',
  'link.failedHeading': 'We could not open your consent',
  'link.retry': 'Try again',
  'link.useOtp': 'Enter your Consent ID and mobile number instead',

  'error.OTP_INVALID': 'That OTP is not correct.',
  'error.attemptsLeft': 'Tries left: {count}.',
  'error.OTP_EXPIRED': 'This OTP has expired. Ask for a new one.',
  'error.TOO_MANY_ATTEMPTS': 'Too many wrong tries. Please wait a while, then start again.',
  'error.TOO_MANY_REQUESTS': 'Too many requests. Please try again in a few minutes.',
  'error.SESSION_EXPIRED': 'Your session has ended. Please sign in again.',
  'error.NOT_WITHDRAWABLE': 'This consent cannot be withdrawn.',
  'error.ALREADY_WITHDRAWN': 'This consent has already been withdrawn.',
  'error.NETWORK': 'No internet connection. Check your connection and try again.',
  'error.LINK_INVALID': 'This link does not work. Open the full link from the SMS again.',
  'error.CONSENT_NOT_FOUND': 'We could not find this consent. Open the full link from your SMS again.',
  'error.UNKNOWN': 'Something went wrong. Please try again.',

  'details.heading': 'Your consent',
  'details.loading': 'Loading your consent…',
  'details.retry': 'Try again',
  'details.consentId': 'Consent ID',
  'details.givenOn': 'Given on',
  'details.givenBy': 'Given by',
  'details.self': 'You',
  'details.purposesHeading': 'What you agreed to',
  'details.purposesIntro':
    'You can withdraw any item marked “Can be withdrawn”. This stops your data being used for it from now on.',
  'details.withdrawn': 'You have withdrawn consent for “{name}”.',
  'details.allConsents': 'All my consents',
  'history.heading': 'Your consents',
  'history.intro': 'Verified with {mobile}. These are all your consent details.',
  'history.loading': 'Loading your consents…',
  'history.empty': 'No consent is recorded yet.',
  'history.givenOn': 'Given on {date}',
  'history.open': 'See details',

  'status.WITHDRAWN': 'Withdrawn',
  'status.EXPIRED': 'Ended',

  'purpose.required': 'Needed for your care. Cannot be withdrawn.',
  'purpose.canWithdraw': 'Can be withdrawn',
  'purpose.validUntil': 'Valid until {date}',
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
  'help.lostSms':
    'You need the Consent ID from the SMS to sign in here. If you lost it, ask staff at your health facility for it.',
  'help.rightsHeading': 'Your rights',
  'help.rights':
    'Under the Digital Personal Data Protection Act, 2023, you can see what you agreed to, withdraw your consent as easily as you gave it, and complain to the grievance officer. If you are not happy with their reply, you can complain to the Data Protection Board of India.',
  'error.OTP_NOT_VERIFIED': 'Please sign in with a new OTP, then withdraw.',
  'error.VERSION_CONFLICT':
    'Your consent changed in the meantime. We have loaded it again; please check and try again.',
  'error.NOT_LINKED': 'This consent is not linked to a patient record yet. Please ask staff at your health facility.',
  'details.guardian': 'Your parent or guardian, on your behalf',
  'details.mode': 'How it was taken',
  'details.language': 'Language',
  'details.type': 'Type',
  'details.service': 'Service',
  'details.decidedThen': 'In this consent: {decision}',
  'details.now': 'Now:',
  'history.currentHeading': 'Your choices now',
  'history.pastHeading': 'Consents you have given',
  'history.fromSms': 'From your SMS',
  'history.noPurposes': 'No purposes are recorded yet.',
  'status.GRANTED': 'Given',
  'status.DENIED': 'Declined',
  'status.RECONSENT_REQUIRED': 'Needs renewal',
  'status.SUPERSEDED': 'Replaced',
  'decision.GRANTED': 'You agreed',
  'decision.DENIED': 'You declined',
  'mode.SELF_READ': 'You read it yourself',
  'mode.READ_ALOUD': 'Read out to you',
  'mode.VOICE_CLIP': 'Voice recording',
  'mode.WITNESSED': 'With a witness',
  'mode.SIGNATURE_PHOTO': 'Signed form',
  'mode.OTP': 'OTP on your phone',
  'event.NEW': 'First consent',
  'event.UPDATE': 'Change to your consent',
  'event.RENEWAL': 'Renewal',
} as const;

export type StringKey = keyof typeof EN;
export type Strings = Record<StringKey, string>;
