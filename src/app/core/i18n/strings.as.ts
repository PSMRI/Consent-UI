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

import type { Strings } from './strings.en';

/** Assamese UI text. Drafted without a native speaker: have one review it before release. */
export const AS: Strings = {
  'app.title': 'মোৰ সন্মতি',
  'app.org': 'AMRIT · পিৰামল স্বাস্থ্য',
  'nav.help': 'সহায়',
  'nav.signOut': 'ওলাই যাওক',
  'lang.label': 'ভাষা',
  'footer.privacy': 'আপুনি ইয়াত দিয়া তথ্য কেৱল আপোনাৰ সন্মতি বিচাৰি উলিয়াবলৈহে ব্যৱহাৰ কৰা হয়।',

  'identity.heading': 'আপোনাৰ সন্মতি চাওক বা উঘাই লওক',
  'identity.intro':
    'আপোনাৰ মোবাইল নম্বৰ দিয়ক। আমি সেই নম্বৰলৈ এটা ওটিপি (OTP) পঠিয়াম, তাৰ পিছত আপোনাৰ সন্মতিৰ সকলো বিৱৰণ দেখুৱাম।',
  'identity.mobile': 'মোবাইল নম্বৰ',
  'identity.mobileHint': 'স্বাস্থ্য কেন্দ্ৰত আপুনি দিয়া নম্বৰটো',
  'identity.submit': 'OTP পঠিয়াওক',
  'identity.errMobile': '১০ অংকৰ মোবাইল নম্বৰ দিয়ক।',
  'identity.needLink': 'সন্মতি দিয়াৰ পিছত পোৱা SMS-ৰ লিংকটো খোলক। ই আপোনাক সন্মতিৰ বিৱৰণ চাবলৈ ইয়ালৈ আনিব।',
  'identity.noSms': 'SMS পোৱা নাই? সহায় লওক',

  'notice.expired': 'ছেছনৰ সময় শেষ হোৱাৰ বাবে আপুনি ওলাই গ’ল। অনুগ্ৰহ কৰি পুনৰ প্ৰৱেশ কৰক।',
  'notice.signedOut': 'আপুনি ওলাই গ’ল।',

  'otp.heading': 'OTP দিয়ক',
  'otp.sent': 'আমি {mobile} লৈ SMS-ৰে OTP পঠিয়াইছোঁ।',
  'otp.label': 'OTP',
  'otp.submit': 'নিশ্চিত কৰক',
  'otp.resend': 'পুনৰ OTP পঠিয়াওক',
  'otp.resendIn': '{seconds} ছেকেণ্ডৰ পিছত নতুন OTP বিচাৰিব পাৰিব',
  'otp.resent': 'আমি নতুন OTP পঠিয়াইছোঁ।',
  'otp.change': 'মোবাইল নম্বৰ সলনি কৰক',
  'otp.errFormat': 'SMS-ত অহা OTP দিয়ক।',

  'link.opening': 'আপোনাৰ সন্মতি খোলা হৈছে…',
  'link.failedHeading': 'আমি আপোনাৰ সন্মতি খুলিব নোৱাৰিলোঁ',
  'link.retry': 'পুনৰ চেষ্টা কৰক',
  'link.useOtp': 'ইয়াৰ সলনি সন্মতি ID আৰু মোবাইল নম্বৰ দিয়ক',

  'error.OTP_INVALID': 'এই OTP শুদ্ধ নহয়।',
  'error.attemptsLeft': 'বাকী থকা চেষ্টা: {count}।',
  'error.OTP_EXPIRED': 'এই OTP-ৰ ম্যাদ শেষ হৈছে। নতুন এটা বিচাৰক।',
  'error.TOO_MANY_ATTEMPTS': 'বহুবাৰ ভুল চেষ্টা হ’ল। অলপ সময় অপেক্ষা কৰি পুনৰ আৰম্ভ কৰক।',
  'error.TOO_MANY_REQUESTS': 'বহুত বেছি অনুৰোধ। কেইমিনিটমানৰ পিছত পুনৰ চেষ্টা কৰক।',
  'error.SESSION_EXPIRED': 'আপোনাৰ ছেছন শেষ হৈছে। অনুগ্ৰহ কৰি পুনৰ প্ৰৱেশ কৰক।',
  'error.NOT_WITHDRAWABLE': 'এই সন্মতি উঘাই ল’ব নোৱাৰি।',
  'error.ALREADY_WITHDRAWN': 'এই সন্মতি ইতিমধ্যে উঘাই লোৱা হৈছে।',
  'error.NETWORK': 'ইণ্টাৰনেট সংযোগ নাই। সংযোগ পৰীক্ষা কৰি পুনৰ চেষ্টা কৰক।',
  'error.LINK_INVALID': 'এই লিংকটোৱে কাম কৰা নাই। SMS ৰ পৰা গোটেই লিংকটো পুনৰ খোলক।',
  'error.CONSENT_NOT_FOUND': 'আমি এই সন্মতি বিচাৰি নাপালোঁ। আপোনাৰ SMS-ৰ সম্পূৰ্ণ লিংকটো আকৌ খোলক।',
  'error.UNKNOWN': 'কিবা ভুল হ’ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',

  'details.heading': 'আপোনাৰ সন্মতি',
  'details.loading': 'আপোনাৰ সন্মতি লোড হৈ আছে…',
  'details.retry': 'পুনৰ চেষ্টা কৰক',
  'details.consentId': 'Consent ID',
  'details.givenOn': 'দিয়াৰ তাৰিখ',
  'details.givenBy': 'কোনে দিলে',
  'details.self': 'আপুনি',
  'details.purposesHeading': 'আপুনি কি কি কথাত সন্মত হৈছিল',
  'details.purposesIntro':
    '“উঘাই ল’ব পাৰি” বুলি চিহ্নিত যিকোনো বিষয় আপুনি উঘাই ল’ব পাৰে। ইয়াৰ পিছৰে পৰা আপোনাৰ তথ্য সেই কামত ব্যৱহাৰ কৰা নহ’ব।',
  'details.withdrawn': 'আপুনি “{name}”-ৰ বাবে সন্মতি প্ৰত্যাহাৰ কৰিছে।',
  'details.allConsents': 'মোৰ সকলো সন্মতি',
  'history.heading': 'আপোনাৰ সন্মতিসমূহ',
  'history.intro': '{mobile}-ৰে সত্যাপিত। এয়া আপোনাৰ সন্মতিৰ সকলো বিৱৰণ।',
  'history.loading': 'আপোনাৰ সন্মতিসমূহ লোড হৈ আছে…',
  'history.empty': 'এতিয়ালৈকে কোনো সন্মতি লিপিবদ্ধ হোৱা নাই।',
  'history.givenOn': '{date} তাৰিখে দিয়া',
  'history.open': 'তথ্য চাওক',

  'status.WITHDRAWN': 'উঘাই লোৱা হৈছে',
  'status.EXPIRED': 'শেষ হৈছে',

  'purpose.required': 'আপোনাৰ চিকিৎসাৰ বাবে প্ৰয়োজনীয়। উঘাই ল’ব নোৱাৰি।',
  'purpose.canWithdraw': 'উঘাই ল’ব পাৰি',
  'purpose.validUntil': '{date} লৈকে বৈধ',
  'purpose.endedOn': '{date} তাৰিখে শেষ হৈছে',
  'purpose.withdraw': 'উঘাই লওক',
  'purpose.giveAgain': 'এই সন্মতি পুনৰ দিবলৈ পৰৱৰ্তী ভ্ৰমণত কৰ্মচাৰীক কওক।',

  'withdraw.heading': 'সন্মতি উঘাই লওক',
  'withdraw.for': 'আপুনি ইয়াৰ বাবে আপোনাৰ সন্মতি উঘাই লৈছে:',
  'withdraw.effectsHeading': 'ইয়াৰ পিছত কি হ’ব',
  'withdraw.effectStop': 'এতিয়াৰ পৰা আমি আপোনাৰ তথ্য এই কামত ব্যৱহাৰ নকৰোঁ।',
  'withdraw.effectCare': 'আপোনাৰ চিকিৎসা আৰু আন সন্মতিসমূহ সলনি নহয়।',
  'withdraw.effectPast': 'আজিৰ আগতে কৰা তথ্যৰ ব্যৱহাৰ ঘূৰাই লোৱা নহয়।',
  'withdraw.effectAgain': 'যিকোনো ভ্ৰমণত আপুনি পুনৰ সন্মতি দিব পাৰে।',
  'withdraw.reasonLabel': 'আপুনি কিয় উঘাই লৈছে? (ইচ্ছাধীন)',
  'withdraw.reason.NO_LONGER_WANT': 'মই আৰু মোৰ তথ্য এই কামত ব্যৱহাৰ কৰিব নিবিচাৰোঁ',
  'withdraw.reason.PRIVACY_CONCERN': 'মোৰ গোপনীয়তাৰ বাবে মই চিন্তিত',
  'withdraw.reason.NOT_EXPLAINED': 'মোক ভালদৰে বুজাই দিয়া হোৱা নাছিল',
  'withdraw.reason.OTHER': 'আন কাৰণ',
  'withdraw.otherLabel': 'অলপ বিতংকৈ কওক (ইচ্ছাধীন)',
  'withdraw.confirm': 'হয়, উঘাই লওক',
  'withdraw.cancel': 'নহয়, মোৰ সন্মতি ৰাখক',
  'withdraw.notAvailable': 'এই বিষয়টো ইয়াৰ পৰা উঘাই ল’ব নোৱাৰি।',

  'help.heading': 'সহায়',
  'help.back': 'উভতি যাওক',
  'help.grievanceHeading': 'প্ৰশ্ন বা অভিযোগ',
  'help.grievanceIntro': 'অভিযোগ বিষয়াৰ সৈতে যোগাযোগ কৰক। তেওঁলোকক আপোনাৰ Consent ID কওক।',
  'help.officer': 'অভিযোগ বিষয়া',
  'help.phone': 'ফোন',
  'help.email': 'ইমেইল',
  'help.address': 'ঠিকনা',
  'help.hours': 'সময়',
  'help.noContact': 'অভিযোগ বিষয়াৰ যোগাযোগৰ তথ্যৰ বাবে আপোনাৰ স্বাস্থ্য কেন্দ্ৰৰ কৰ্মচাৰীক সোধক।',
  'help.offlineHeading': 'এই ৱেবছাইট নোহোৱাকৈ উঘাই লওক',
  'help.offline': 'যিকোনো ভ্ৰমণত কৰ্মচাৰীক আপোনাৰ সন্মতি উঘাই ল’বলৈ ক’ব পাৰে।',
  'help.lostSmsHeading': 'SMS হেৰাল?',
  'help.lostSms': 'ইয়াত প্ৰৱেশ কৰিবলৈ SMS-ত থকা সন্মতি ID লাগিব। যদি হেৰাইছে, আপোনাৰ স্বাস্থ্য কেন্দ্ৰৰ কৰ্মচাৰীৰ পৰা লওক।',
  'help.rightsHeading': 'আপোনাৰ অধিকাৰ',
  'help.rights':
    'ডিজিটেল ব্যক্তিগত তথ্য সুৰক্ষা আইন, ২০২৩ অনুসৰি, আপুনি কি কথাত সন্মত হৈছিল সেয়া চাব পাৰে, সন্মতি দিয়াৰ দৰেই সহজে উঘাই ল’ব পাৰে, আৰু অভিযোগ বিষয়াৰ ওচৰত অভিযোগ কৰিব পাৰে। তেওঁলোকৰ উত্তৰত সন্তুষ্ট নহ’লে আপুনি ভাৰতৰ তথ্য সুৰক্ষা ব’ৰ্ডত অভিযোগ কৰিব পাৰে।',
  'error.OTP_NOT_VERIFIED': 'অনুগ্ৰহ কৰি নতুন OTP-ৰে প্ৰৱেশ কৰক, তাৰ পিছত প্ৰত্যাহাৰ কৰক।',
  'error.VERSION_CONFLICT': 'ইতিমধ্যে আপোনাৰ সন্মতি সলনি হৈছে। আমি পুনৰ লোড কৰিছোঁ; অনুগ্ৰহ কৰি পৰীক্ষা কৰি পুনৰ চেষ্টা কৰক।',
  'error.NOT_LINKED':
    'এই সন্মতি এতিয়াও কোনো ৰোগীৰ ৰেকৰ্ডৰ সৈতে সংযুক্ত হোৱা নাই। অনুগ্ৰহ কৰি আপোনাৰ স্বাস্থ্য কেন্দ্ৰৰ কৰ্মচাৰীক সোধক।',
  'details.guardian': 'আপোনাৰ পিতৃ-মাতৃ বা অভিভাৱকে, আপোনাৰ হৈ',
  'details.mode': 'কেনেকৈ লোৱা হৈছিল',
  'details.language': 'ভাষা',
  'details.type': 'প্ৰকাৰ',
  'details.service': 'সেৱা',
  'details.decidedThen': 'এই সন্মতিত: {decision}',
  'details.now': 'এতিয়া:',
  'history.currentHeading': 'এতিয়া আপোনাৰ পছন্দ',
  'history.pastHeading': 'আপুনি দিয়া সন্মতিসমূহ',
  'history.fromSms': 'আপোনাৰ SMS-ৰ পৰা',
  'history.noPurposes': 'এতিয়ালৈকে কোনো উদ্দেশ্য লিপিবদ্ধ হোৱা নাই।',
  'status.GRANTED': 'দিয়া হৈছে',
  'status.DENIED': 'অস্বীকাৰ কৰা হৈছে',
  'status.RECONSENT_REQUIRED': 'পুনৰ লাগিব',
  'status.SUPERSEDED': 'সলনি কৰা হৈছে',
  'decision.GRANTED': 'আপুনি সন্মতি দিছিল',
  'decision.DENIED': 'আপুনি অস্বীকাৰ কৰিছিল',
  'mode.SELF_READ': 'আপুনি নিজে পঢ়িছিল',
  'mode.READ_ALOUD': 'আপোনাক পঢ়ি শুনোৱা হৈছিল',
  'mode.VOICE_CLIP': 'মাতৰ ৰেকৰ্ডিং',
  'mode.WITNESSED': 'সাক্ষীৰ উপস্থিতিত',
  'mode.SIGNATURE_PHOTO': 'চহী কৰা ফৰ্ম',
  'mode.OTP': 'আপোনাৰ ফোনত OTP',
  'event.NEW': 'প্ৰথম সন্মতি',
  'event.UPDATE': 'সন্মতিত সলনি',
  'event.RENEWAL': 'নবীকৰণ',
};
