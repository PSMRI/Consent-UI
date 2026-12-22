# Consent-UI: backend contract (proposed)

Consent-UI is a public page. A beneficiary opens it from a link in the SMS they get after giving consent, and uses it to see what they agreed to and to withdraw consent. This document is what the UI expects from the backend. Nothing here exists in Common-API yet; it is a proposal to agree with the backend team before building it.

The UI runs today against `MockConsentApi` (`src/app/core/api/mock-consent-api.ts`), which behaves as described here.

## 1. The flow

```
Consent taken at a visit (HWC / MMU / FLW app)
        │
        ▼
SMS 1 "consent given": Consent ID + link to Consent-UI
        │
        ▼
Consent-UI:  Consent ID + mobile ──► POST otp/send ──► SMS with OTP
             OTP                 ──► POST otp/verify ──► session token
             view                ──► GET  record
             withdraw a purpose  ──► POST withdraw ──► SMS 2 "consent withdrawn"
```

The link in the SMS carries no token. It is the same link for everyone (`https://<host>/consent/`, optionally `?id=<ConsentID>&lang=hi` to fill in the ID and language). Proof of identity is the OTP sent to the mobile number stored with the consent.

## 2. Conventions

- Base path: `{commonAPI}consent/public/`, served by Common-API.
- These endpoints are **unauthenticated** at the gateway (no AMRIT user JWT). `record` and `withdraw` take `Authorization: Bearer <sessionToken>` from `otp/verify`.
- Every answer uses the usual AMRIT envelope:

  ```json
  { "statusCode": 200, "status": "Success", "errorMessage": "", "data": { } }
  ```

- On failure, `statusCode` is not 200 and `data` carries a machine-readable code:

  ```json
  { "statusCode": 5000, "status": "Failure", "errorMessage": "…", "data": { "errorCode": "OTP_INVALID", "attemptsLeft": 2 } }
  ```

  The UI shows its own translated text for each `errorCode`, never `errorMessage`. HTTP 401 is read as `SESSION_EXPIRED` and HTTP 429 as `TOO_MANY_REQUESTS`, whatever the body says.

| errorCode | When |
| --- | --- |
| `OTP_INVALID` | Wrong OTP. Include `attemptsLeft`. |
| `OTP_EXPIRED` | OTP past its expiry, or `otpRef` unknown. |
| `TOO_MANY_ATTEMPTS` | Wrong-OTP limit reached for this `otpRef`. |
| `TOO_MANY_REQUESTS` | Send-OTP rate limit hit (per Consent ID, per mobile, per IP). |
| `SESSION_EXPIRED` | Missing, invalid or expired session token. |
| `NOT_WITHDRAWABLE` | Purpose is mandatory or `isWithdrawable = false`. |
| `ALREADY_WITHDRAWN` | Purpose is not ACTIVE. |

## 3. Endpoints

### POST `otp/send`

```json
{ "consentId": "CN-2026-000123", "mobileNumber": "9876543210", "languageCode": "hi" }
```

→ `data`:

```json
{ "otpRef": "opaque-string", "expiresInSeconds": 300, "resendAfterSeconds": 30 }
```

- **Always answer 200 with a fresh `otpRef`, whether or not the Consent ID and mobile match.** Send the SMS only when they match. Otherwise the page reveals which Consent IDs and numbers exist.
- Compare against the mobile number stored with the consent record (the beneficiary's, or the representative's if a representative consented).
- Send the OTP SMS in `languageCode`, falling back to English.
- Suggested limits: 6-digit OTP, 5-minute expiry, 30 s between sends, 5 sends per Consent ID per hour, 3 wrong tries per OTP.

### POST `otp/verify`

```json
{ "otpRef": "opaque-string", "otp": "123456" }
```

→ `data`:

```json
{ "sessionToken": "opaque-or-jwt", "expiresInSeconds": 900 }
```

The token is scoped to that one Consent ID and is good only for `record` and `withdraw`. 15 minutes is suggested; the UI signs the user out when it runs out.

### GET `record?languageCode=hi`

Header `Authorization: Bearer <sessionToken>`. → `data` is a `ConsentRecord`:

```json
{
  "consentId": "CN-2026-000123",
  "beneficiaryName": "R*** K***",
  "mobileMasked": "******3210",
  "facilityName": "Primary Health Centre, Rampur",
  "projectName": "HWC",
  "givenAt": "2026-11-08T10:20:00Z",
  "givenBy": "SELF",
  "representativeName": null,
  "representativeRelation": null,
  "languageCode": "hi",
  "message": {
    "body": "…",
    "dataItems": "…",
    "retention": "…",
    "recipients": "…",
    "withdrawalInfo": "…",
    "audioUrl": null
  },
  "purposes": [
    {
      "purposeCode": "ABHA_LINK",
      "name": "…",
      "description": "…",
      "legalBasis": "Consent",
      "isMandatory": false,
      "isWithdrawable": true,
      "status": "ACTIVE",
      "validUntil": "2029-11-07T10:20:00Z",
      "withdrawnAt": null
    }
  ],
  "grievance": { "officerName": "…", "phone": "…", "email": "…", "address": "…", "officeHours": "…" }
}
```

- `beneficiaryName` and `mobileMasked` **must be masked by the server**. This page is public, and the full name must never reach it.
- `message` is the **published consent message version the beneficiary actually consented to** (Admin-UI > Consent Message), in `languageCode` if that language was published, otherwise English. `audioUrl` is that version's recording, if any.
- `purposes` are the purposes from Admin-UI > Consent Purposes that this consent covers, with this beneficiary's status for each. `status` is `ACTIVE`, `WITHDRAWN` or `EXPIRED` (computed from `validUntil`).
- `grievance` is the project's grievance contact from the consent message. Return the central contact when the project has none.

### POST `withdraw`

Header `Authorization: Bearer <sessionToken>`.

```json
{ "purposeCode": "FOLLOW_UP", "reasonCode": "OTHER", "reasonText": "Too many messages", "languageCode": "hi" }
```

`reasonCode` is one of `NO_LONGER_WANT`, `PRIVACY_CONCERN`, `NOT_EXPLAINED`, `OTHER`, or null. `reasonText` is at most 500 characters, sent only with `OTHER`.

→ `data`:

```json
{ "record": { "…": "the updated ConsentRecord" }, "smsSent": true }
```

- Do not delete anything. Mark the beneficiary's purpose `WITHDRAWN` with `withdrawnAt`, the channel (`SELF_SERVICE_WEB`), the reason, and the source IP/user agent for the audit trail.
- Field apps must see the withdrawal at the next visit, and downstream processing for that purpose must stop.
- Send SMS 2 (below). If it fails, the withdrawal still stands. Return `smsSent: false`.

## 4. The SMS messages

Both should be configured as SMS templates (Admin-UI > SMS Templates already manages templates through `sms/getSMSTemplates` etc.), as new SMS types, in English and Hindi at least. DLT registration is needed for each template and language.

**SMS 1: consent given** (sent by the field app's backend when consent is saved)

> EN: You gave consent at {facility} on {date}. Consent ID: {consentId}. To see or withdraw it: {link}. Grievance: {grievancePhone} – PSMRI
>
> HI: आपने {date} को {facility} पर सहमति दी। सहमति ID: {consentId}। देखने या वापस लेने के लिए: {link}। शिकायत: {grievancePhone} – PSMRI

**OTP SMS**

> EN: {otp} is your OTP to see your consent {consentId}. Valid for 5 minutes. Do not share it. – PSMRI
>
> HI: सहमति {consentId} देखने के लिए आपका OTP {otp} है। 5 मिनट तक मान्य। इसे किसी से साझा न करें। – PSMRI

**SMS 2: consent withdrawn**

> EN: You withdrew consent for "{purpose}" on {date}. Consent ID: {consentId}. If this was not you, call {grievancePhone}. – PSMRI
>
> HI: आपने {date} को "{purpose}" के लिए सहमति वापस ली। सहमति ID: {consentId}। अगर यह आपने नहीं किया, तो {grievancePhone} पर कॉल करें। – PSMRI

## 5. Security checklist for the backend

- Same answer from `otp/send` whether or not details match (no enumeration).
- Rate limits on `otp/send` and `otp/verify` per Consent ID, per mobile and per IP; lock an `otpRef` after 3 wrong tries.
- Store OTPs hashed; single use; invalidate older OTPs when a new one is sent.
- Session token scoped to one Consent ID, short-lived, sent only in the `Authorization` header (never in a URL).
- Mask name and mobile in `record`.
- CORS: allow only the Consent-UI origin on `consent/public/*`.
- Audit every OTP send and verify, every record view and every withdrawal.
