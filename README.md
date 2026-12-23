# Consent-UI

The AMRIT beneficiary consent portal. A beneficiary opens the link from their consent SMS, proves the phone the SMS went to with an OTP, and sees that one consent: what they chose for each purpose, its state today, and the notice they were shown. There is no AMRIT login.

## The flow

1. The SMS link is `https://<host>/consent/?<consentId>`, for example `https://uatamrit.piramalswasthya.org/consent/?26122212345`. The page reads the ID from `location.search` (not the Angular router). New IDs are 11 digits; older consents have a UUID. Any other link shows "This link is not valid. Please check the SMS." and calls no API.
2. The beneficiary types their 10-digit mobile number. **P1** sends an OTP only if it is the number the consent SMS went to, but always answers the same way, so the page always says "If this number matches our records, an OTP has been sent to it."
3. They type the 6-digit OTP. **P2** gives a view token, valid for 15 minutes.
4. **P3** reads the consent with that token, and the page shows it.
5. The **download icon** in the header (next to the language dropdown, once the consent is open) opens the browser's print window, where the beneficiary picks "Save as PDF". The browser draws the text, so Hindi and Assamese print correctly with no fonts to ship. The PDF leaves out the header, footer and buttons, and the file is named `Consent-<consentId>`.

The heading shows the beneficiary's name from P3's `beneficiaryName` (the full name from identity), for example "Asha Devi Consent", and "Your consent" when it is null.

**Withdraw consent** (red outline) does not withdraw anything yet: Consent-API has no public withdraw call, so it shows how to withdraw today, through staff or the grievance officer.

| Call | Request                                                                                           | Gives                               |
| ---- | ------------------------------------------------------------------------------------------------- | ----------------------------------- |
| P1   | `POST consent/v1/public/consents/{consentId}/otp` with `{ "phone": "9876543210" }`                | `{ challengeId, expiresInSeconds }` |
| P2   | `POST consent/v1/public/consents/{consentId}/otp/{challengeId}/verify` with `{ "otp": "123456" }` | `{ viewToken, expiresInSeconds }`   |
| P3   | `GET consent/v1/public/consents/{consentId}` with header `X-Consent-View-Token: <viewToken>`      | the consent                         |

Paths are relative to `environment.consentAPI` (`https://<host>/consent-api/`). The calls send only `Content-Type`: no `Authorization` or `JwtToken`.

Errors are shown by `error.code`, never by the message: `VALIDATION_FAILED`, `OTP_INVALID` (a wrong code and a number that did not match get the same message), `OTP_EXPIRED` (back to the number step), `RATE_LIMITED`, `UNAUTHENTICATED` (token ended: back to the number step), `NOT_FOUND`, `DEPENDENCY_UNAVAILABLE`. The server's `traceId` is shown as "Reference for support".

### Security rules the page keeps

- The challenge ID and view token live in memory only (no storage, cookies or URL). Reloading the tab means verifying again. The consent closes when the token's 15 minutes end.
- The phone, OTP and token never go in the URL, title or logs.
- Server text (notice, purpose descriptions) is shown as plain text with `white-space: pre-line`, never as HTML.
- Send OTP again is offered after 30 seconds; Verify is disabled while a request is in flight.

## Getting started

Requires Node 20.19+ (Angular 20).

```bash
git clone https://github.com/PSMRI/Consent-UI.git
cd Consent-UI
npm install --legacy-peer-deps
cp src/environments/environment.mock.ts src/environments/environment.ts
npm run start:mock
```

The app is served under `/consent/`, as on the server.

### Try it with the mock

Open http://localhost:4200/consent/?26122212345

- Mobile `9876543210` is the number the SMS went to; OTP `123456` opens the consent. Any other number "gets" an OTP that never works, as on the server.
- A wrong OTP shows "The OTP is wrong, or the number does not match our records."; after 5 the challenge is locked. `000000` shows "The OTP has expired".
- `9999999999` shows the rate-limit message; `9000000000` shows "We could not send the OTP right now".
- http://localhost:4200/consent/?3f2b9c1e-7d4a-4c2e-9b1a-0e5d6f7a8b9c is an older consent from a paper form, given by a guardian, whose notice text is no longer stored.
- http://localhost:4200/consent/?123 shows "This link is not valid".

### Against a real Consent-API

`npm start` calls the UAT Consent-API directly (`https://uatamrit.piramalswasthya.org/consent-api/`, from `environment.test.ts`). The browser only allows that if Consent-API lists `http://localhost:4200` in `cors.allowed-origins`; until then, use `npm run start:uat-proxy`, which calls `/consent-api/` on the dev server and forwards it to UAT. `start:dev` and `start:local` use the same kind of proxy (see `proxy/`). On the server the page and the API share the host, so no CORS setting is needed there.

## Environments

`src/environments/environment.ts` is git-ignored (AMRIT convention). Copy the one you need:

| File                         | Use                                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| `environment.mock.ts`        | No backend; mock API                                                                           |
| `environment.proxy.ts`       | Used by `start:uat-proxy`, `start:dev`, `start:local`: calls `/consent-api/` on the dev server |
| `environment.local.ts`       | Consent-API on `localhost:8100`                                                                |
| `environment.dev.ts`         | Dev Consent-API (amritwprdev)                                                                  |
| `environment.test.ts`        | UAT Consent-API (uatamrit)                                                                     |
| `environment.prod.ts`        | Production fallback                                                                            |
| `environment.ci.ts.template` | Rendered by `npm run build-ci` from the env var `CONSENT_API_BASE`                             |

The Help page has no grievance contact of its own: it asks the beneficiary to get it from staff, and the consent's notice shows the grievance text published with it.

## Scripts

| Command                   | What it does                                            |
| ------------------------- | ------------------------------------------------------- |
| `npm start`               | Dev server calling the UAT Consent-API directly         |
| `npm run start:uat`       | Same as `npm start`                                     |
| `npm run start:uat-proxy` | Dev server, proxied to the UAT Consent-API              |
| `npm run start:dev`       | Dev server, proxied to amritwprdev `/consent-api/`      |
| `npm run start:local`     | Dev server, proxied to `http://localhost:8100/`         |
| `npm run start:mock`      | Dev server on the mock API                              |
| `npm run build-ci`        | Production build from env vars (used by CI and deploys) |
| `npm run test:ci`         | Unit tests once, headless Chrome                        |
| `npm run lint`            | ESLint                                                  |
| `npm run format`          | Prettier                                                |

## Deployment

The page is served by nginx at `/consent/` on the same host as Consent-API (`/consent-api/`).

1. Jenkins (`AMRIT-Deployment-Files/jenkins/Jenkinsfile_<env>`, `buildNextUIService`) clones this repo, sets `CONSENT_API_BASE = ${PROJECT_URL}/consent-api/` (the only value `environment.ci.ts.template` needs; the pipeline stops if it is empty), and runs:
   ```bash
   npm install --legacy-peer-deps
   npm run build-ci -- --base-href /consent/
   ```
   and copies `dist/consent-ui/` to the server.
2. nginx, in the server block for the host (the `?26122212345` part reaches the page unchanged; `/consent/` does not clash with `/consent-api/`):
   ```nginx
   # Beneficiary consent portal, opened from the SMS link: /consent/?26122212345
   location /consent/ {
       alias /var/www/consent-portal/;
       try_files $uri $uri/ /consent/index.html;
   }
   ```
   If the server's regex location for the other UIs is used instead (`/var/www/html/<app>`), add `consent` to it.
3. In the existing `location /consent-api/` block, pass the real client IP, which Consent-API's OTP limits count: `proxy_set_header X-Forwarded-For $remote_addr;` (not `$proxy_add_x_forwarded_for`). Add no nginx `limit_req` to `/consent-api/`.
4. Backend: a Consent-API build with the public APIs (`consent.admin.service-key` set); a Common-API build whose consent OTP endpoints accept Consent-API's service key (`consent-api.service-key`, same value). DLT: the link domain must be whitelisted on the consent SMS template.

## How it is built

- Angular 20, standalone components, signals, zoneless; Tailwind CSS 4. No router, no AMRIT login, no Common-UI.
- `src/app/core/consent-id.ts`: the consent ID from the link.
- `src/app/core/api/`: `ConsentApi` (P1–P3), `HttpConsentApi` and `MockConsentApi`. `environment.useMockApi` picks one.
- `src/app/core/portal.service.ts`: the steps (number → OTP → consent), with the challenge and token in memory.
- `src/app/pages/`: `portal` (switches the steps), `phone`, `otp`, `consent` and `help`.
- `src/app/shared/ui/`: the button and input.
- `src/app/core/i18n/`: UI text in `strings.en.ts`, `strings.hi.ts` and `strings.as.ts`. The compiler fails the build if a language misses a key. The notice and purpose texts come from the server in the language the consent was given in.

Write UI text for someone reading on a phone, possibly in a second language: short sentences and no legal terms. Have Hindi and Assamese changes reviewed by a native speaker.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
