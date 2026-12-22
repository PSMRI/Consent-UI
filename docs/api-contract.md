# Consent-UI: backend contract (proposed)

Consent-UI is a public page. A beneficiary opens it from a link in the SMS they get after giving consent, or signs in with their mobile number and an OTP to see every consent recorded with that number, and uses it to see what they agreed to and to withdraw consent. This document is what the UI expects from the backend. Nothing here exists in Common-API yet; it is a proposal to agree with the backend team before building it.

The UI runs today against `MockConsentApi` (`src/app/core/api/mock-consent-api.ts`), which behaves as described here.

## 1. The flow

```
Consent taken at a visit (HWC / MMU / FLW app)
        │
        ▼
SMS 1 "consent given": short link https://<short-domain>/<code>
        │  302 (short-link service)
        ▼
https://<host>/consent/v/<code>?lang=<lang>
        │
        ▼
Consent-UI:  code                ──► POST link/open ──► session token for that one consent (no OTP)
             view                ──► GET  record?consentId=…
             withdraw a purpose  ──► POST withdraw ──► SMS 2 "consent withdrawn"

Consent history, and the way in without the link (https://<host>/consent/self):
             mobile number       ──► POST otp/send   ──► SMS with OTP
             OTP                 ──► POST otp/verify ──► session token for every consent of that number
             list                ──► GET  records
             open one            ──► GET  record?consentId=…
             withdraw a purpose  ──► POST withdraw
```

The SMS link is a **secret link**: a random code that stands for one consent. Whoever has the link sees that consent and can withdraw from it, with no OTP. That is the same trust as the SMS itself, which already goes only to the number stored with the consent. Section 3c covers the link in detail.

The mobile number + OTP sign-in shows the beneficiary's **consent history**: every consent recorded with that number, newest first, each with its status and its purposes' statuses. They open one to see it in full or to withdraw from it. One number is often shared by a family, so the history may hold consents of several people (for example a mother's own and the ones she gave for her children); each item carries the masked name so they can be told apart.

## 2. Conventions

- Base path: `{commonAPI}consent/public/`, served by Common-API.
- These endpoints are **unauthenticated** at the gateway (no AMRIT user JWT). `records`, `record` and `withdraw` take `Authorization: Bearer <sessionToken>` from `otp/verify` or `link/open`.
- Every answer uses the usual AMRIT envelope:

  ```json
  { "statusCode": 200, "status": "Success", "errorMessage": "", "data": {} }
  ```

- On failure, `statusCode` is not 200 and `data` carries a machine-readable code:

  ```json
  {
    "statusCode": 5000,
    "status": "Failure",
    "errorMessage": "…",
    "data": { "errorCode": "OTP_INVALID", "attemptsLeft": 2 }
  }
  ```

  The UI shows its own translated text for each `errorCode`, never `errorMessage`. HTTP 401 is read as `SESSION_EXPIRED` and HTTP 429 as `TOO_MANY_REQUESTS`, whatever the body says.

| errorCode           | When                                                 |
| ------------------- | ---------------------------------------------------- |
| `OTP_INVALID`       | Wrong OTP. Include `attemptsLeft`.                   |
| `OTP_EXPIRED`       | OTP past its expiry, or `otpRef` unknown.            |
| `TOO_MANY_ATTEMPTS` | Wrong-OTP limit reached for this `otpRef`.           |
| `TOO_MANY_REQUESTS` | Send-OTP rate limit hit (per mobile, per IP).        |
| `SESSION_EXPIRED`   | Missing, invalid or expired session token.           |
| `CONSENT_NOT_FOUND` | `consentId` unknown, or not one the session may see. |
| `NOT_WITHDRAWABLE`  | Purpose is mandatory or `isWithdrawable = false`.    |
| `ALREADY_WITHDRAWN` | Purpose is not ACTIVE.                               |

## 3. Endpoints

### POST `otp/send`

```json
{ "mobileNumber": "9876543210", "languageCode": "hi" }
```

→ `data`:

```json
{ "otpRef": "opaque-string", "expiresInSeconds": 300, "resendAfterSeconds": 30 }
```

- **Always answer 200 with a fresh `otpRef`, whether or not any consent is recorded with the number.** Send the SMS only when at least one is. Otherwise the page reveals which numbers are in AMRIT.
- Match against the mobile number stored with each consent record (the beneficiary's, or the representative's if a representative consented). The UI sends 10 digits, without +91 or a leading 0.
- Send the OTP SMS in `languageCode`, falling back to English.
- Suggested limits: 6-digit OTP, 5-minute expiry, 30 s between sends, 5 sends per mobile number per hour, 3 wrong tries per OTP.

### POST `otp/verify`

```json
{ "otpRef": "opaque-string", "otp": "123456" }
```

→ `data`:

```json
{ "sessionToken": "opaque-or-jwt", "expiresInSeconds": 900 }
```

The token is scoped to the verified mobile number: it can see and withdraw every consent recorded with that number, and is good only for `records`, `record` and `withdraw`. 15 minutes is suggested; the UI signs the user out when it runs out. The UI then opens `records`.

### POST `link/open`

Trades the code from the SMS link for a session. No `Authorization` header.

```json
{ "code": "k7Qx2mBp", "languageCode": "hi" }
```

→ `data`: as for `otp/verify`, plus the consent the link stands for:

```json
{ "sessionToken": "opaque-or-jwt", "expiresInSeconds": 900, "consentId": "CN-2026-000123" }
```

- The token is scoped to **the link's consent only**, not to the whole mobile number: `records` returns just that consent, and `record` / `withdraw` refuse any other with `CONSENT_NOT_FOUND`. The UI opens that consent straight away. To see the whole history, the beneficiary signs in with mobile number and OTP.
- Error codes: `LINK_INVALID` for an unknown or revoked code (one answer for both, so codes cannot be probed), `TOO_MANY_REQUESTS` when rate-limited.
- The UI checks the code is 6–16 letters and digits before calling.

### GET `records?languageCode=hi`

The consent history. Header `Authorization: Bearer <sessionToken>`. → `data`:

```json
{
  "mobileMasked": "******3210",
  "consents": [
    {
      "consentId": "CN-2026-000123",
      "beneficiaryName": "R*** K***",
      "facilityName": "Primary Health Centre, Rampur",
      "projectName": "HWC",
      "givenAt": "2026-11-08T10:20:00Z",
      "givenBy": "SELF",
      "representativeName": null,
      "representativeRelation": null,
      "status": "PARTLY_WITHDRAWN",
      "purposes": [
        { "purposeCode": "TREATMENT", "name": "…", "isMandatory": true, "status": "ACTIVE", "withdrawnAt": null },
        {
          "purposeCode": "RESEARCH",
          "name": "…",
          "isMandatory": false,
          "status": "WITHDRAWN",
          "withdrawnAt": "2026-12-09T08:00:00Z"
        }
      ]
    }
  ]
}
```

- Every consent the session may see (all those recorded with the verified number, or the link's one consent), **newest first**, including withdrawn and ended ones. An empty `consents` list is a normal answer.
- `status` of a consent follows the same rule as the staff search (section 3b): from its optional purposes, all active → `ACTIVE`; some withdrawn and some active → `PARTLY_WITHDRAWN`; none active and some withdrawn → `WITHDRAWN`; all ended → `EXPIRED`.
- Purpose `name`s in `languageCode`, falling back to English. `beneficiaryName`, `representativeName` and `mobileMasked` **masked by the server**, as in `record`.

### GET `record?consentId=CN-2026-000123&languageCode=hi`

One consent of the session, in full. Header `Authorization: Bearer <sessionToken>`. `CONSENT_NOT_FOUND` when the session may not see `consentId`. → `data` is a `ConsentRecord`:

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
    "audioUrl": null,
    "declaration": "…",
    "declarationAudioUrl": null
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
- `message` is the **published consent message version the beneficiary actually consented to** (Admin-UI > Consent Message), in `languageCode` if that language was published, otherwise English. `audioUrl` is that version's recording, if any. `languageCode` is the language actually returned, so `en` when the requested language was not published; the page then says the message is shown in English.
- `declaration` is the declaration the beneficiary agreed to in that version: the guardian / representative declaration when `givenBy` is `REPRESENTATIVE` and the project wrote one, otherwise the patient declaration. `declarationAudioUrl` is that declaration's recording (Admin-UI records the message, the patient declaration and the guardian declaration separately), or `null`.
- `purposes` are the purposes from Admin-UI > Consent Purposes that this consent covers, with this beneficiary's status for each. `status` is `ACTIVE`, `WITHDRAWN` or `EXPIRED` (computed from `validUntil`).
- `grievance` is the project's grievance contact from the consent message. Return the central contact when the project has none.

### POST `withdraw`

Header `Authorization: Bearer <sessionToken>`.

```json
{
  "consentId": "CN-2026-000123",
  "purposeCode": "FOLLOW_UP",
  "reasonCode": "OTHER",
  "reasonText": "Too many messages",
  "languageCode": "hi"
}
```

`consentId` says which of the session's consents; `CONSENT_NOT_FOUND` when the session may not see it.

`reasonCode` is one of `NO_LONGER_WANT`, `PRIVACY_CONCERN`, `NOT_EXPLAINED`, `OTHER`, or null. `reasonText` is at most 500 characters, sent only with `OTHER`.

→ `data`:

```json
{ "record": { "…": "the updated ConsentRecord" }, "smsSent": true }
```

- Do not delete anything. Mark the beneficiary's purpose `WITHDRAWN` with `withdrawnAt`, the channel (`SELF_SERVICE_WEB`), the reason, and the source IP/user agent for the audit trail.
- Field apps must see the withdrawal at the next visit, and downstream processing for that purpose must stop.
- Send SMS 2 (below). If it fails, the withdrawal still stands. Return `smsSent: false`.

## 3b. Staff endpoints

The staff area signs in with the normal AMRIT login (Common-API `user/userAuthenticate`, then Admin-API `getServiceProviderid`) and only provider admins (`ProviderAdmin` role) get in. These two endpoints are new. Common-API checks the session (`Authorization: <key>` and the `Jwttoken` cookie, as for Admin-UI) and that `serviceProviderID` is the admin's own, then forwards to Consent-API. Responses use the AMRIT envelope; an ended session is `statusCode` 5002.

### POST `common-api/consent/admin/consents/search`

```json
{
  "serviceProviderID": 3,
  "search": "CN-2026",
  "projectId": 12,
  "status": "ACTIVE",
  "from": "2026-12-01",
  "to": "2026-12-18",
  "page": 0,
  "pageSize": 20
}
```

- `search` (may be empty) matches the Consent ID, the beneficiary ID, the name, or the last digits of the mobile number.
- `projectId`, `status` (`ACTIVE`, `PARTLY_WITHDRAWN`, `WITHDRAWN`, `EXPIRED`), `from` and `to` (dates the consent was given, inclusive) may be `null`.
- Only consents in the projects of that service provider are returned, newest first.

`data`:

```json
{
  "items": [
    {
      "consentId": "CN-2026-002064",
      "benRegId": 900000,
      "beneficiaryId": "28000000000",
      "beneficiaryName": "Ramesh Kumar",
      "mobileMasked": "******4821",
      "projectId": 12,
      "projectName": "UATMMU",
      "facilityName": "MMU Van 1, Kamrup",
      "context": "REGISTRATION",
      "givenAt": "2026-12-17T10:20:00Z",
      "givenBy": "REPRESENTATIVE",
      "representativeName": "Sunita Kumar",
      "representativeRelation": "Mother",
      "takenBy": "asha.devi",
      "status": "PARTLY_WITHDRAWN",
      "purposes": [
        {
          "purposeCode": "TREATMENT",
          "name": "Treatment and care",
          "isMandatory": true,
          "isWithdrawable": false,
          "status": "ACTIVE"
        },
        {
          "purposeCode": "FOLLOW_UP",
          "name": "Reminders and follow-up calls",
          "isMandatory": false,
          "isWithdrawable": true,
          "status": "WITHDRAWN"
        }
      ]
    }
  ],
  "total": 64,
  "summary": { "total": 64, "ACTIVE": 41, "PARTLY_WITHDRAWN": 12, "WITHDRAWN": 6, "EXPIRED": 5 },
  "projects": [{ "projectId": 12, "projectName": "UATMMU" }]
}
```

- `status` of a consent comes from its optional purposes: all active → `ACTIVE`; some withdrawn and some active → `PARTLY_WITHDRAWN`; none active and some withdrawn → `WITHDRAWN`; all ended → `EXPIRED`.
- `summary` counts all the admin's consents, ignoring the filters. `projects` lists the admin's projects for the project filter.
- Mask the mobile number. The name is shown to the admin because they act on the patient's request.

### POST `common-api/consent/admin/consents/withdraw`

```json
{
  "serviceProviderID": 3,
  "consentId": "CN-2026-002064",
  "benRegId": 900000,
  "purposeCodes": ["FOLLOW_UP", "RESEARCH"],
  "channel": "PHONE",
  "reasonCode": "OTHER",
  "reasonText": "Moved to another district",
  "withdrawnBy": "padmin"
}
```

- Common-API forwards this to Consent-API `POST /consent/v1/principals/{benRegId}/withdrawals` with a new `Idempotency-Key`, recording `channel` (`IN_PERSON`, `PHONE`, `WRITTEN`), the reason and `withdrawnBy` in the audit log.
- Refuse a mandatory or non-withdrawable purpose (`data.errorCode` `NOT_WITHDRAWABLE`) and one already withdrawn (`ALREADY_WITHDRAWN`).
- Send the "consent withdrawn" SMS (section 4) as for a withdrawal by the patient.
- `data`: the updated consent, in the same shape as an item of the search.

## 3c. The SMS short link

Owned by the backend (Consent-API / Common-API). Consent-UI only needs the `/v/<code>` address and `link/open` above.

**When consent is saved** (where `ConsentNotifier` sends the SMS today):

1. Create a link row:

   | column                         | notes                                                                        |
   | ------------------------------ | ---------------------------------------------------------------------------- |
   | `code`                         | 8 characters base62 from `SecureRandom` (about 47 bits); unique              |
   | `consent_id`                   | the consent it opens                                                         |
   | `language_code`                | the language the consent was given in                                        |
   | `created_at`                   |                                                                              |
   | `open_count`, `last_opened_at` | for audit                                                                    |
   | `revoked`                      | set when the consent is replaced or on request; a revoked link stops working |

   Links do not expire (the patient may look months later). One consent may have more than one link, e.g. if the SMS is resent.

2. Send SMS 1 with `{#url#}` = `<short-base-url>/<code>`.

**The short domain:** `GET https://<short-domain>/<code>` → `302` to `<portal-base-url>/v/<code>?lang=<language_code>`. An unknown code redirects to `<portal-base-url>/self` (no error page that confirms whether a code exists). Send `Cache-Control: no-store` and `Referrer-Policy: no-referrer`, and rate-limit per IP.

**Proposed settings:**

```properties
consent.sms.template=Dear Beneficiary, your consent is recorded. View details: {url}. For complaints/withdrawal, email: {email}. -PSMRI
consent.sms.dlt-template-id=        # from the DLT portal, once Airtel approves the template
consent.link.short-base-url=        # e.g. https://psmri.in/c  (the short domain, when ready)
consent.link.portal-base-url=       # e.g. https://amrit.piramalswasthya.org/consent
consent.grievance.email=            # used when the project has none
```

Until the short domain is ready, `short-base-url` can be the portal's own `/v` address (`<portal-base-url>/v`): the UI then gets the code directly, and nothing else changes when the short domain arrives.

## 4. The SMS messages

**SMS 1: consent given**, the DLT template submitted to Airtel (the text must match it character for character):

> Dear Beneficiary, your consent is recorded. View details: {#url#}. For complaints/withdrawal, email: {#var#}. -PSMRI

- `{#url#}`: `<short-base-url>/<code>`. Its domain must be whitelisted with the template on DLT.
- `{#var#}`: the grievance email of the project, else `consent.grievance.email`. DLT variables are about 30 characters at most.
- The fixed text is about 102 characters; keep URL + email under about 58 so the SMS stays one part (160 characters).
- English only for now; a Hindi or Assamese version needs its own DLT template (Unicode, 70 characters a part).

The texts below for the OTP SMS, SMS 2 and the older SMS 1 draft are proposals. They should be configured as SMS templates (Admin-UI > SMS Templates already manages templates through `sms/getSMSTemplates` etc.), as new SMS types, in English and Hindi at least. DLT registration is needed for each template and language.

**SMS 1, earlier draft** (replaced by the DLT template above)

> EN: You gave consent at {facility} on {date}. Consent ID: {consentId}. To see or withdraw it: {link}. Grievance: {grievancePhone} – PSMRI
>
> HI: आपने {date} को {facility} पर सहमति दी। सहमति ID: {consentId}। देखने या वापस लेने के लिए: {link}। शिकायत: {grievancePhone} – PSMRI

**OTP SMS**

> EN: {otp} is your OTP to see your consents. Valid for 5 minutes. Do not share it. – PSMRI
>
> HI: अपनी सहमतियाँ देखने के लिए आपका OTP {otp} है। 5 मिनट तक मान्य। इसे किसी से साझा न करें। – PSMRI

**SMS 2: consent withdrawn**

> EN: You withdrew consent for "{purpose}" on {date}. Consent ID: {consentId}. If this was not you, call {grievancePhone}. – PSMRI
>
> HI: आपने {date} को "{purpose}" के लिए सहमति वापस ली। सहमति ID: {consentId}। अगर यह आपने नहीं किया, तो {grievancePhone} पर कॉल करें। – PSMRI

## 5. Security checklist for the backend

- Same answer from `otp/send` whether or not the number has any consent (no enumeration).
- Rate limits on `otp/send` and `otp/verify` per mobile and per IP; lock an `otpRef` after 3 wrong tries.
- Store OTPs hashed; single use; invalidate older OTPs when a new one is sent.
- Session token scoped to the verified mobile number's consents (or, from `link/open`, to the link's one consent), short-lived, sent only in the `Authorization` header (never in a URL). Check on every `record` and `withdraw` call that `consentId` is in the token's scope.
- Link codes: random from `SecureRandom`, never sequential or derived from the Consent ID; never written to logs (log the link row id); `LINK_INVALID` for both unknown and revoked codes; rate-limit `link/open` and the redirect per IP; audit every open.
- Mask names and mobile in `records` and `record`.
- CORS: allow only the Consent-UI origin on `consent/public/*`.
- Audit every OTP send and verify, every history and record view, and every withdrawal.
