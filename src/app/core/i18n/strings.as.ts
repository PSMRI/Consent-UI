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
  'app.title': 'সন্মতিৰ বিৱৰণ',
  'app.org': 'AMRIT · পিৰামল স্বাস্থ্য',
  'nav.help': 'সহায়',
  'lang.label': 'ভাষা',
  'footer.privacy': 'এই সন্মতি আপোনাৰ নে নহয় পৰীক্ষা কৰিবলৈহে আমি আপোনাৰ মোবাইল নম্বৰ ব্যৱহাৰ কৰোঁ।',

  'phone.heading': 'আপোনাৰ সন্মতি চাওক',
  'phone.intro':
    'যি মোবাইল নম্বৰলৈ সন্মতিৰ SMS আহিছিল, সেই নম্বৰটো দিয়ক। আমি তালৈ এটা ওটিপি (OTP) পঠিয়াম, তাৰ পিছত আপোনাৰ সন্মতি দেখুৱাম।',
  'phone.label': 'মোবাইল নম্বৰ',
  'phone.hint': '১০টা অংক, যি নম্বৰলৈ সন্মতিৰ SMS আহিছিল',
  'phone.submit': 'OTP পঠিয়াওক',
  'phone.errFormat': 'অনুগ্ৰহ কৰি নম্বৰটো পৰীক্ষা কৰক। ১০টা অংক দিয়ক।',
  'phone.noSms': 'SMS পোৱা নাই? সহায় লওক',

  'notice.expired': 'সন্মতি চোৱাৰ সময় শেষ হৈছে। অনুগ্ৰহ কৰি পুনৰ নিশ্চিত কৰক।',
  'notice.otpExpired': 'OTP-ৰ ম্যাদ উকলিছে। অনুগ্ৰহ কৰি নতুন OTP বিচাৰক।',
  'notice.signedOut': 'আপুনি আপোনাৰ সন্মতি বন্ধ কৰিছে।',

  'otp.heading': 'OTP দিয়ক',
  'otp.sent': 'যদি এই নম্বৰ আমাৰ ৰেকৰ্ডৰ সৈতে মিলে, তেন্তে তালৈ OTP পঠিওৱা হৈছে।',
  'otp.label': 'OTP (৬টা অংক)',
  'otp.submit': 'নিশ্চিত কৰক',
  'otp.resend': 'পুনৰ OTP পঠিয়াওক',
  'otp.resendIn': '{seconds} ছেকেণ্ডৰ পিছত নতুন OTP বিচাৰিব পাৰিব',
  'otp.resent': 'যদি এই নম্বৰ আমাৰ ৰেকৰ্ডৰ সৈতে মিলে, তেন্তে তালৈ নতুন OTP পঠিওৱা হৈছে।',
  'otp.change': 'মোবাইল নম্বৰ সলনি কৰক',
  'otp.errFormat': '৬টা অংকৰ OTP দিয়ক।',

  'error.LINK_INVALID': 'এই লিংকটো শুদ্ধ নহয়। অনুগ্ৰহ কৰি SMS-টো পৰীক্ষা কৰক।',
  'error.VALIDATION_FAILED': 'অনুগ্ৰহ কৰি আপুনি দিয়া তথ্য পৰীক্ষা কৰক।',
  'error.OTP_INVALID': 'OTP ভুল, বা এই নম্বৰ আমাৰ ৰেকৰ্ডৰ সৈতে নিমিলে।',
  'error.OTP_EXPIRED': 'OTP-ৰ ম্যাদ উকলিছে। অনুগ্ৰহ কৰি নতুন OTP বিচাৰক।',
  'error.RATE_LIMITED': 'বহুবাৰ চেষ্টা কৰা হৈছে। অনুগ্ৰহ কৰি এঘণ্টাৰ পিছত পুনৰ চেষ্টা কৰক।',
  'error.UNAUTHENTICATED': 'সন্মতি চোৱাৰ সময় শেষ হৈছে। অনুগ্ৰহ কৰি পুনৰ নিশ্চিত কৰক।',
  'error.NOT_FOUND': 'আমি এই সন্মতি বিচাৰি নাপালোঁ।',
  'error.DEPENDENCY_UNAVAILABLE': 'এতিয়া OTP পঠিয়াব পৰা নগ’ল। অনুগ্ৰহ কৰি পিছত চেষ্টা কৰক।',
  'error.NETWORK': 'ইণ্টাৰনেট সংযোগ নাই। সংযোগ পৰীক্ষা কৰি পুনৰ চেষ্টা কৰক।',
  'error.UNKNOWN': 'কিবা ভুল হ’ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
  'error.reference': 'সহায়ৰ বাবে প্ৰসংগ: {id}',

  'consent.heading': 'আপোনাৰ সন্মতি',
  'consent.headingNamed': '{name}ৰ সন্মতি',
  'consent.download': 'সন্মতি ডাউনলোড কৰক (PDF)',
  'consent.downloadedOn': 'ডাউনলোডৰ তাৰিখ: {date}',
  'consent.withdraw': 'সন্মতি প্ৰত্যাহাৰ কৰক',
  'consent.withdrawInfo':
    'অনলাইনত সন্মতি প্ৰত্যাহাৰৰ সুবিধা এতিয়াও উপলব্ধ নহয়। সন্মতি প্ৰত্যাহাৰ কৰিবলৈ পৰৱৰ্তী ভ্ৰমণত কৰ্মচাৰীক কওক বা অভিযোগ বিষয়াৰ সৈতে যোগাযোগ কৰক (সহায় চাওক)।',
  'consent.id': 'সন্মতি ID',
  'consent.givenOn': 'কেতিয়া দিয়া হৈছিল',
  'consent.givenBy': 'কোনে দিছিল',
  'consent.type': 'প্ৰকাৰ',
  'consent.mode': 'কেনেকৈ লোৱা হৈছিল',
  'consent.language': 'ভাষা',
  'consent.programme': 'কাৰ্যসূচী',
  'consent.project': 'প্ৰকল্প {id}',
  'consent.smsTo': 'SMS পঠিওৱা হৈছিল',
  'consent.withdrawalReason': 'উঘাই লোৱাৰ কাৰণ',
  'consent.purposesHeading': 'আপুনি কি বাছিছিল',
  'consent.noPurposes': 'এই সন্মতিত কোনো উদ্দেশ্য লিখা নাই।',
  'consent.change':
    'আপোনাৰ সন্মতি সলনি কৰিবলৈ বা উঘাই ল’বলৈ পিছৰ ভ্ৰমণত কৰ্মচাৰীক কওক, বা অভিযোগ বিষয়াৰ সৈতে যোগাযোগ কৰক (সহায় চাওক)।',

  'party.SELF': 'আপুনি',
  'party.GUARDIAN': 'আপোনাৰ পিতৃ-মাতৃ বা অভিভাৱকে, আপোনাৰ হৈ',

  'purpose.required': 'আপোনাৰ চিকিৎসাৰ বাবে প্ৰয়োজনীয়',
  'purpose.now': 'এতিয়া:',
  'purpose.changedLater': 'পিছত সলনি কৰা হৈছে',
  'purpose.validUntil': '{date} লৈকে বৈধ',
  'decision.GRANT': 'আপুনি সন্মতি দিছিল',
  'decision.DENY': 'আপুনি অস্বীকাৰ কৰিছিল',

  'noticeText.heading': 'আপোনাক দেখুওৱা জাননী',
  'noticeText.version': 'সংস্কৰণ {version}, {date} তাৰিখে প্ৰকাশিত',
  'noticeText.dataItems': 'কি তথ্য লোৱা হয়',
  'noticeText.recipients': 'কাৰ সৈতে ভাগ কৰা হয়',
  'noticeText.retention': 'কিমান দিন ৰখা হয়',
  'noticeText.withdrawalInfo': 'কেনেকৈ উঘাই ল’ব',
  'noticeText.grievanceInfo': 'প্ৰশ্ন বা অভিযোগ',
  'noticeText.missing': 'এই সন্মতিৰ জাননীৰ পাঠ এতিয়া সংৰক্ষিত নাই।',

  'status.GRANTED': 'দিয়া হৈছে',
  'status.DENIED': 'অস্বীকাৰ কৰা হৈছে',
  'status.WITHDRAWN': 'উঘাই লোৱা হৈছে',
  'status.EXPIRED': 'শেষ হৈছে',
  'status.RECONSENT_REQUIRED': 'পুনৰ লাগিব',
  'status.SUPERSEDED': 'সলনি কৰা হৈছে',

  'event.NEW': 'প্ৰথম সন্মতি',
  'event.UPDATE': 'সন্মতিত সলনি',
  'event.RENEWAL': 'নবীকৰণ',
  'event.WITHDRAWAL': 'সন্মতি উঘাই লোৱা',
  'event.LEGACY': 'কাগজৰ ফৰ্মৰ পৰা',

  'mode.SELF_READ': 'আপুনি নিজে পঢ়িছিল',
  'mode.READ_ALOUD': 'আপোনাক পঢ়ি শুনোৱা হৈছিল',
  'mode.WITNESSED': 'সাক্ষীৰ উপস্থিতিত',
  'mode.SIGNATURE_PHOTO': 'চহী কৰা ফৰ্ম',
  'mode.OTP': 'আপোনাৰ ফোনত OTP',
  'mode.PAPER': 'কাগজৰ ফৰ্ম',

  'help.heading': 'সহায়',
  'help.back': 'উভতি যাওক',
  'help.grievanceHeading': 'প্ৰশ্ন বা অভিযোগ',
  'help.noContact': 'অভিযোগ বিষয়াৰ যোগাযোগৰ তথ্যৰ বাবে আপোনাৰ স্বাস্থ্য কেন্দ্ৰৰ কৰ্মচাৰীক সোধক।',
  'help.changeHeading': 'আপোনাৰ সন্মতি সলনি কৰক বা উঘাই লওক',
  'help.change': 'যিকোনো ভ্ৰমণত কৰ্মচাৰীক আপোনাৰ সন্মতি সলনি কৰিবলৈ বা উঘাই ল’বলৈ কওক।',
  'help.lostSmsHeading': 'SMS হেৰাল?',
  'help.lostSms': 'ইয়াত আপোনাৰ সন্মতি খুলিবলৈ সন্মতিৰ SMS-ৰ লিংক লাগিব। যদি হেৰাইছে, আপোনাৰ স্বাস্থ্য কেন্দ্ৰৰ কৰ্মচাৰীক সোধক।',
  'help.rightsHeading': 'আপোনাৰ অধিকাৰ',
  'help.rights':
    'ডিজিটেল ব্যক্তিগত তথ্য সুৰক্ষা আইন, ২০২৩ অনুসৰি, আপুনি কি কথাত সন্মত হৈছিল সেয়া চাব পাৰে, সন্মতি দিয়াৰ দৰেই সহজে উঘাই ল’ব পাৰে, আৰু অভিযোগ বিষয়াৰ ওচৰত অভিযোগ কৰিব পাৰে। তেওঁলোকৰ উত্তৰত সন্তুষ্ট নহ’লে আপুনি ভাৰতৰ তথ্য সুৰক্ষা ব’ৰ্ডত অভিযোগ কৰিব পাৰে।',
};
