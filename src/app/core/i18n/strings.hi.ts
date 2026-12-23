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
  'app.title': 'सहमति का विवरण',
  'app.org': 'AMRIT · पीरामल स्वास्थ्य',
  'nav.help': 'सहायता',
  'lang.label': 'भाषा',
  'footer.privacy': 'आपके मोबाइल नंबर का उपयोग हम केवल यह जाँचने के लिए करते हैं कि यह सहमति आपकी है।',

  'phone.heading': 'अपनी सहमति देखें',
  'phone.intro':
    'वह मोबाइल नंबर डालें जिस पर सहमति का SMS आया था। हम उस पर एक वन-टाइम पासवर्ड (OTP) भेजेंगे, फिर आपकी सहमति दिखाएँगे।',
  'phone.label': 'मोबाइल नंबर',
  'phone.hint': '10 अंक, वही नंबर जिस पर सहमति का SMS आया था',
  'phone.submit': 'OTP भेजें',
  'phone.errFormat': 'कृपया नंबर जाँचें। 10 अंक डालें।',
  'phone.noSms': 'SMS नहीं मिला? सहायता लें',

  'notice.expired': 'सहमति देखने का आपका समय समाप्त हो गया है। कृपया फिर से पुष्टि करें।',
  'notice.otpExpired': 'OTP की समय-सीमा समाप्त हो गई है। कृपया नया OTP माँगें।',
  'notice.signedOut': 'आपने अपनी सहमति बंद कर दी है।',

  'otp.heading': 'OTP डालें',
  'otp.sent': 'अगर यह नंबर हमारे रिकॉर्ड से मेल खाता है, तो उस पर OTP भेज दिया गया है।',
  'otp.label': 'OTP (6 अंक)',
  'otp.submit': 'पुष्टि करें',
  'otp.resend': 'OTP फिर से भेजें',
  'otp.resendIn': '{seconds} सेकंड बाद आप नया OTP माँग सकते हैं',
  'otp.resent': 'अगर यह नंबर हमारे रिकॉर्ड से मेल खाता है, तो उस पर नया OTP भेज दिया गया है।',
  'otp.change': 'मोबाइल नंबर बदलें',
  'otp.errFormat': '6 अंकों का OTP डालें।',

  'error.LINK_INVALID': 'यह लिंक सही नहीं है। कृपया SMS जाँचें।',
  'error.VALIDATION_FAILED': 'कृपया जो भरा है उसे जाँचें।',
  'error.OTP_INVALID': 'OTP गलत है, या यह नंबर हमारे रिकॉर्ड से मेल नहीं खाता।',
  'error.OTP_EXPIRED': 'OTP की समय-सीमा समाप्त हो गई है। कृपया नया OTP माँगें।',
  'error.RATE_LIMITED': 'बहुत अधिक प्रयास हो गए। कृपया एक घंटे बाद फिर कोशिश करें।',
  'error.UNAUTHENTICATED': 'सहमति देखने का आपका समय समाप्त हो गया है। कृपया फिर से पुष्टि करें।',
  'error.NOT_FOUND': 'हमें यह सहमति नहीं मिली।',
  'error.DEPENDENCY_UNAVAILABLE': 'अभी OTP नहीं भेजा जा सका। कृपया बाद में कोशिश करें।',
  'error.NETWORK': 'इंटरनेट कनेक्शन नहीं है। अपना कनेक्शन जाँचें और फिर से प्रयास करें।',
  'error.UNKNOWN': 'कुछ गलत हो गया। कृपया फिर से प्रयास करें।',
  'error.reference': 'सहायता के लिए संदर्भ: {id}',

  'consent.heading': 'आपकी सहमति',
  'consent.headingNamed': '{name} की सहमति',
  'consent.download': 'सहमति डाउनलोड करें (PDF)',
  'consent.downloadedOn': 'डाउनलोड की तारीख: {date}',
  'consent.withdraw': 'सहमति वापस लें',
  'consent.withdrawInfo':
    'ऑनलाइन सहमति वापस लेने की सुविधा अभी उपलब्ध नहीं है। सहमति वापस लेने के लिए अगली विज़िट पर कर्मचारियों से कहें या शिकायत अधिकारी से संपर्क करें (सहायता देखें)।',
  'consent.id': 'सहमति ID',
  'consent.givenOn': 'कब दी गई',
  'consent.givenBy': 'किसने दी',
  'consent.type': 'प्रकार',
  'consent.mode': 'कैसे ली गई',
  'consent.language': 'भाषा',
  'consent.programme': 'कार्यक्रम',
  'consent.project': 'परियोजना {id}',
  'consent.smsTo': 'SMS भेजा गया',
  'consent.withdrawalReason': 'वापस लेने का कारण',
  'consent.purposesHeading': 'आपने क्या चुना',
  'consent.noPurposes': 'इस सहमति में कोई उद्देश्य दर्ज नहीं है।',
  'consent.change':
    'अपनी सहमति बदलने या वापस लेने के लिए अगली विज़िट पर कर्मचारियों से कहें, या शिकायत अधिकारी से संपर्क करें (सहायता देखें)।',

  'party.SELF': 'आपने',
  'party.GUARDIAN': 'आपके माता-पिता या अभिभावक ने, आपकी ओर से',

  'purpose.required': 'आपके इलाज के लिए ज़रूरी',
  'purpose.now': 'अभी:',
  'purpose.changedLater': 'बाद में बदली गई',
  'purpose.validUntil': '{date} तक मान्य',
  'decision.GRANT': 'आपने हाँ कहा',
  'decision.DENY': 'आपने मना किया',

  'noticeText.heading': 'आपको दिखाई गई सूचना',
  'noticeText.version': 'संस्करण {version}, {date} को प्रकाशित',
  'noticeText.dataItems': 'कौन-सी जानकारी ली जाती है',
  'noticeText.recipients': 'यह किसके साथ साझा की जाती है',
  'noticeText.retention': 'यह कितने समय तक रखी जाती है',
  'noticeText.withdrawalInfo': 'सहमति कैसे वापस लें',
  'noticeText.grievanceInfo': 'प्रश्न या शिकायत',
  'noticeText.missing': 'इस सहमति की सूचना का पाठ अब उपलब्ध नहीं है।',

  'status.GRANTED': 'दी गई',
  'status.DENIED': 'मना की गई',
  'status.WITHDRAWN': 'वापस ली गई',
  'status.EXPIRED': 'समाप्त',
  'status.RECONSENT_REQUIRED': 'फिर से लेनी है',
  'status.SUPERSEDED': 'बदली गई',

  'event.NEW': 'पहली सहमति',
  'event.UPDATE': 'सहमति में बदलाव',
  'event.RENEWAL': 'नवीनीकरण',
  'event.WITHDRAWAL': 'सहमति वापसी',
  'event.LEGACY': 'कागज़ी फ़ॉर्म से',

  'mode.SELF_READ': 'आपने खुद पढ़ा',
  'mode.READ_ALOUD': 'आपको पढ़कर सुनाया गया',
  'mode.WITNESSED': 'गवाह के सामने',
  'mode.SIGNATURE_PHOTO': 'हस्ताक्षर किया फ़ॉर्म',
  'mode.OTP': 'आपके फ़ोन पर OTP',
  'mode.PAPER': 'कागज़ी फ़ॉर्म',

  'help.heading': 'सहायता',
  'help.back': 'वापस',
  'help.grievanceHeading': 'प्रश्न या शिकायत',
  'help.noContact': 'शिकायत अधिकारी के संपर्क विवरण के लिए अपने स्वास्थ्य केंद्र के कर्मचारियों से पूछें।',
  'help.changeHeading': 'अपनी सहमति बदलें या वापस लें',
  'help.change': 'किसी भी विज़िट पर कर्मचारियों से अपनी सहमति बदलने या वापस लेने के लिए कहें।',
  'help.lostSmsHeading': 'SMS खो गया?',
  'help.lostSms':
    'यहाँ अपनी सहमति खोलने के लिए सहमति SMS का लिंक चाहिए। अगर वह खो गया है, तो अपने स्वास्थ्य केंद्र के कर्मचारियों से पूछें।',
  'help.rightsHeading': 'आपके अधिकार',
  'help.rights':
    'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत, आप देख सकते हैं कि आपने किस बात के लिए सहमति दी, अपनी सहमति उतनी ही आसानी से वापस ले सकते हैं जितनी आसानी से दी थी, और शिकायत अधिकारी से शिकायत कर सकते हैं। अगर आप उनके जवाब से संतुष्ट नहीं हैं, तो आप भारतीय डेटा संरक्षण बोर्ड से शिकायत कर सकते हैं।',
};
