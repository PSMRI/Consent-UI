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

/** Hindi UI text. Have a native speaker review before release. */
export const HI: Strings = {
  'app.title': 'मेरी सहमति',
  'app.org': 'AMRIT · पीरामल स्वास्थ्य',
  'nav.help': 'सहायता',
  'nav.signOut': 'बाहर निकलें',
  'lang.label': 'भाषा',
  'footer.privacy': 'आप यहाँ जो जानकारी भरते हैं, उसका उपयोग हम केवल आपकी सहमति ढूँढने के लिए करते हैं।',

  'identity.heading': 'अपनी सहमति देखें या वापस लें',
  'identity.intro': 'हमारे भेजे गए SMS में दी गई सहमति ID और अपना मोबाइल नंबर डालें। हम उस नंबर पर एक वन-टाइम पासवर्ड (OTP) भेजेंगे।',
  'identity.consentId': 'सहमति ID',
  'identity.consentIdHint': 'यह SMS में है। उदाहरण: CN-2026-000123',
  'identity.mobile': 'मोबाइल नंबर',
  'identity.mobileHint': 'वह नंबर जो आपने स्वास्थ्य केंद्र पर दिया था',
  'identity.submit': 'OTP भेजें',
  'identity.errConsentId': 'सहमति ID वैसे ही डालें जैसे SMS में लिखी है।',
  'identity.errMobile': '10 अंकों का मोबाइल नंबर डालें।',
  'identity.noSms': 'SMS नहीं मिला? सहायता लें',

  'notice.expired': 'सत्र समाप्त होने के कारण आप बाहर हो गए हैं। कृपया फिर से प्रवेश करें।',
  'notice.signedOut': 'आप बाहर निकल गए हैं।',

  'otp.heading': 'OTP डालें',
  'otp.sent': 'अगर यह जानकारी हमारे रिकॉर्ड से मेल खाती है, तो हमने इस सहमति से जुड़े मोबाइल नंबर पर SMS से 6 अंकों का OTP भेजा है।',
  'otp.label': 'OTP',
  'otp.submit': 'पुष्टि करें',
  'otp.resend': 'OTP फिर से भेजें',
  'otp.resendIn': '{seconds} सेकंड बाद आप नया OTP माँग सकते हैं',
  'otp.resent': 'हमने नया OTP भेज दिया है।',
  'otp.change': 'सहमति ID या मोबाइल नंबर बदलें',
  'otp.errFormat': '6 अंकों का OTP डालें।',

  'error.OTP_INVALID': 'यह OTP सही नहीं है।',
  'error.attemptsLeft': 'बचे हुए प्रयास: {count}।',
  'error.OTP_EXPIRED': 'इस OTP की समय-सीमा खत्म हो गई है। नया OTP माँगें।',
  'error.TOO_MANY_ATTEMPTS': 'बहुत अधिक गलत प्रयास। कृपया कुछ देर रुककर फिर से शुरू करें।',
  'error.TOO_MANY_REQUESTS': 'बहुत अधिक अनुरोध। कृपया कुछ मिनट बाद फिर से प्रयास करें।',
  'error.SESSION_EXPIRED': 'आपका सत्र समाप्त हो गया है। कृपया फिर से प्रवेश करें।',
  'error.NOT_WITHDRAWABLE': 'यह सहमति वापस नहीं ली जा सकती।',
  'error.ALREADY_WITHDRAWN': 'यह सहमति पहले ही वापस ली जा चुकी है।',
  'error.NETWORK': 'इंटरनेट कनेक्शन नहीं है। अपना कनेक्शन जाँचें और फिर से प्रयास करें।',
  'error.UNKNOWN': 'कुछ गलत हो गया। कृपया फिर से प्रयास करें।',

  'details.heading': 'आपकी सहमति',
  'details.loading': 'आपकी सहमति लोड हो रही है…',
  'details.retry': 'फिर से प्रयास करें',
  'details.consentId': 'सहमति ID',
  'details.name': 'नाम',
  'details.givenOn': 'दी गई तारीख',
  'details.facility': 'स्वास्थ्य केंद्र',
  'details.givenBy': 'किसने दी',
  'details.self': 'आपने',
  'details.representative': '{name} ({relation}) ने आपकी ओर से',
  'details.purposesHeading': 'आपने किन बातों के लिए सहमति दी',
  'details.purposesIntro':
    '“वापस ली जा सकती है” वाली किसी भी सहमति को आप वापस ले सकते हैं। इसके बाद उस काम के लिए आपके डेटा का उपयोग बंद हो जाएगा।',
  'details.aboutHeading': 'आपके डेटा के बारे में',
  'details.dataItems': 'हम कौन-सा डेटा लेते हैं',
  'details.retention': 'हम इसे कब तक रखते हैं',
  'details.recipients': 'हम इसे किसके साथ साझा करते हैं',
  'details.withdrawalInfo': 'सहमति वापस लेने के दूसरे तरीके',
  'details.listen': 'सहमति संदेश सुनें',
  'details.withdrawn': 'आपने “{name}” के लिए सहमति वापस ले ली है। पुष्टि के लिए हमने आपको SMS भेजा है।',
  'details.withdrawnNoSms': 'आपने “{name}” के लिए सहमति वापस ले ली है।',

  'status.ACTIVE': 'चालू',
  'status.WITHDRAWN': 'वापस ली गई',
  'status.EXPIRED': 'समाप्त',

  'purpose.required': 'आपके इलाज के लिए ज़रूरी। वापस नहीं ली जा सकती।',
  'purpose.canWithdraw': 'वापस ली जा सकती है',
  'purpose.legalBasis': 'हम इसका उपयोग क्यों कर सकते हैं: {basis}',
  'purpose.validUntil': '{date} तक मान्य',
  'purpose.withdrawnOn': '{date} को वापस ली गई',
  'purpose.endedOn': '{date} को समाप्त हुई',
  'purpose.withdraw': 'वापस लें',
  'purpose.giveAgain': 'यह सहमति फिर से देने के लिए, अगली विज़िट पर कर्मचारियों से कहें।',

  'withdraw.heading': 'सहमति वापस लें',
  'withdraw.for': 'आप इसके लिए अपनी सहमति वापस ले रहे हैं:',
  'withdraw.effectsHeading': 'इसके बाद क्या होगा',
  'withdraw.effectStop': 'अब से हम इस काम के लिए आपके डेटा का उपयोग बंद कर देंगे।',
  'withdraw.effectCare': 'आपका इलाज और आपकी दूसरी सहमतियाँ नहीं बदलेंगी।',
  'withdraw.effectPast': 'आज से पहले आपके डेटा का जो उपयोग हुआ, वह वापस नहीं होगा।',
  'withdraw.effectAgain': 'आप किसी भी विज़िट पर फिर से सहमति दे सकते हैं।',
  'withdraw.reasonLabel': 'आप सहमति क्यों वापस ले रहे हैं? (वैकल्पिक)',
  'withdraw.reason.NO_LONGER_WANT': 'मैं नहीं चाहता/चाहती कि इसके लिए मेरे डेटा का उपयोग हो',
  'withdraw.reason.PRIVACY_CONCERN': 'मुझे अपनी निजता की चिंता है',
  'withdraw.reason.NOT_EXPLAINED': 'मुझे यह ठीक से समझाया नहीं गया था',
  'withdraw.reason.OTHER': 'कोई और कारण',
  'withdraw.otherLabel': 'और बताएँ (वैकल्पिक)',
  'withdraw.confirm': 'हाँ, वापस लें',
  'withdraw.cancel': 'नहीं, सहमति बनी रहे',
  'withdraw.notAvailable': 'यह सहमति यहाँ से वापस नहीं ली जा सकती।',

  'help.heading': 'सहायता',
  'help.back': 'वापस',
  'help.grievanceHeading': 'प्रश्न या शिकायत',
  'help.grievanceIntro': 'शिकायत अधिकारी से संपर्क करें। उन्हें अपनी सहमति ID बताएँ।',
  'help.officer': 'शिकायत अधिकारी',
  'help.phone': 'फ़ोन',
  'help.email': 'ईमेल',
  'help.address': 'पता',
  'help.hours': 'समय',
  'help.noContact': 'शिकायत अधिकारी के संपर्क विवरण के लिए अपने स्वास्थ्य केंद्र के कर्मचारियों से पूछें।',
  'help.offlineHeading': 'इस वेबसाइट के बिना सहमति वापस लें',
  'help.offline': 'आप किसी भी विज़िट पर कर्मचारियों से भी अपनी सहमति वापस लेने के लिए कह सकते हैं।',
  'help.lostSmsHeading': 'SMS खो गया?',
  'help.lostSms': 'स्वास्थ्य केंद्र के कर्मचारी आपको आपकी सहमति ID बता सकते हैं और SMS फिर से भेज सकते हैं।',
  'help.rightsHeading': 'आपके अधिकार',
  'help.rights':
    'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत, आप देख सकते हैं कि आपने किस बात के लिए सहमति दी, अपनी सहमति उतनी ही आसानी से वापस ले सकते हैं जितनी आसानी से दी थी, और शिकायत अधिकारी से शिकायत कर सकते हैं। अगर आप उनके जवाब से संतुष्ट नहीं हैं, तो आप भारतीय डेटा संरक्षण बोर्ड से शिकायत कर सकते हैं।',
};
