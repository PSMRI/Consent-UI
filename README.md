# Consent-UI

The AMRIT consent portal for patients (`/consent/<consentId>`, `/self`). No AMRIT login is involved. After a beneficiary gives consent at a visit, they get an SMS with a link to `/consent/<consentId>` (on UAT: `https://uatamrit.piramalswasthya.org/consent/<consentId>`). It opens the first screen, which asks only for their mobile number; they add it and the OTP sent to it, and then see all their consent details. There they can:

- **see** all their consents: each purpose as it stands now, and every consent given (when, by whom, how, and what was decided), in English, Hindi or Assamese;
- **withdraw** consent for any purpose the program allows to be withdrawn (Admin-UI > Consent Purposes > "Withdrawable");
- **find** the grievance officer's contact and their rights under the DPDP Act, 2023.

The app calls Consent-API, the same endpoints MMU and the Admin-UI consent withdrawal screen use, in this order: Send OTP calls `POST consent/v1/otp/challenges` (`refId` is the Consent ID from the link); then `.../{challengeId}/verify`; only once the OTP is verified, `GET consent/v1/consents/{consentId}` (gives the patient) and `GET consent/v1/principals/{benRegId}/consents`; a withdrawal is `POST consent/v1/principals/{benRegId}/withdrawals`. Neither the link nor the OTP needs an AMRIT account.

Set `environment.consentAPI` to the Consent-API base URL. With `useMockApi` the app runs on an in-browser mock of those endpoints instead. ([docs/api-contract.md](docs/api-contract.md) describes an older proposal and is out of date.)

## Getting started

Requires Node 20.19+ (Angular 20).

```bash
git clone --recurse-submodules https://github.com/PSMRI/Consent-UI.git
cd Consent-UI
npm install --legacy-peer-deps
cp src/environments/environment.mock.ts src/environments/environment.ts
npm start
```

Open http://localhost:4200/.

### Try it with the mock

With `environment.mock.ts` (or `npm run start:mock`), no backend is needed. `npm start` and `start:uat` call the UAT Consent-API directly from the browser (`environment.test.ts`), so UAT must allow the page's origin (CORS). `start:dev` and `start:local` call `/consent-api/` on the dev server, which forwards it (see `proxy/`).

Patients, from the SMS link, at http://localhost:4200/consent/CN-2026-000123:

- The first screen asks only for a mobile number (the Consent ID from the link is kept, not shown). Enter any 10-digit number starting 6–9; `9999999999` shows the rate-limit message.
- OTP `123456` signs in and shows all the patient's consent details: each purpose now (Withdraw where allowed) and three consents, the one from the SMS marked, one given by a guardian.
- A different OTP shows "wrong OTP" with tries left (3 tries); `000000` shows "OTP expired".
- http://localhost:4200/consent/CN-2026-000999 shows "not linked to a patient record" after the OTP; an unknown Consent ID shows "could not find this consent". Opening http://localhost:4200/self without the link asks to open the SMS link.
- Withdrawals last until you reload the page.

### Shared UI (Common-UI submodule)

Buttons and inputs come from [Common-UI](https://github.com/PSMRI/Common-UI) (`angular-zard-migration` branch), checked out at `Common-UI/` and imported as `@common-ui/*`. If you cloned without `--recurse-submodules`:

```bash
git submodule update --init --recursive
```

## Environments

`src/environments/environment.ts` is git-ignored (AMRIT convention). Copy the one you need:

| File                         | Use                                                                                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `environment.mock.ts`        | No backend; mock API                                                                                                                                                            |
| `environment.local.ts`       | Consent-API on `localhost:8100`                                                                                                                                                 |
| `environment.dev.ts`         | Dev Consent-API (amritwprdev)                                                                                                                                                   |
| `environment.test.ts`        | UAT Consent-API (uatamrit)                                                                                                                                                      |
| `environment.proxy.ts`       | Used by `start:dev` / `start:local`: calls `/consent-api/` on the dev server, which forwards it                                                                                 |
| `environment.prod.ts`        | Production fallback                                                                                                                                                             |
| `environment.ci.ts.template` | Rendered by `npm run build-ci` from env vars: `CONSENT_API_BASE`, `GRIEVANCE_OFFICER_NAME`, `GRIEVANCE_PHONE`, `GRIEVANCE_EMAIL`, `GRIEVANCE_ADDRESS`, `GRIEVANCE_OFFICE_HOURS` |

The `centralGrievance` contact is shown on the Help page.

## Scripts

| Command               | What it does                                            |
| --------------------- | ------------------------------------------------------- |
| `npm start`           | Dev server on the UAT Consent-API (same as `start:uat`) |
| `npm run start:dev`   | Dev server, proxied to amritwprdev `/consent-api/`      |
| `npm run start:uat`   | Dev server calling uatamrit `/consent-api/` directly    |
| `npm run start:local` | Dev server, proxied to `http://localhost:8100/`         |
| `npm run start:mock`  | Dev server on the mock API                              |
| `npm run build-ci`    | Production build from env vars (used by CI and deploys) |
| `npm run test:ci`     | Unit tests once, headless Chrome                        |
| `npm run lint`        | ESLint                                                  |
| `npm run format`      | Prettier                                                |

The SMS link `https://<host>/consent/<consentId>` works both ways the app can be deployed: at the host root (route `consent/:consentId`), or under `/consent/` with `--base-href /consent/` (the path after the base is then just the Consent ID, and the first screen is `https://<host>/consent/self`).

## Deployment

Deployed like the other Angular 20 AMRIT UIs (Helpline104-UI-NEXT): no Maven, no WAR.

1. Jenkins (`AMRIT-Deployment-Files/jenkins/Jenkinsfile_<env>`, `buildNextUIService`) clones this repo with submodules, sets the env vars of `environment.ci.ts.template` (`CONSENT_API_BASE = ${PROJECT_URL}/consent-api/` and the `GRIEVANCE_*` values; the pipeline stops if any is empty), and runs:
   ```bash
   npm install --legacy-peer-deps
   npm run build-ci -- --base-href /consent/
   ```
2. It copies `dist/consent-ui/` to `/var/www/html/consent` on the server.
3. nginx serves it with the other UIs, falling back to `/consent/index.html` for app routes. Add `consent` to the UI location:
   ```nginx
   location ~ ^/(admin|aam|ecd|104|1097|mmu|scheduler|tm|consent)(/.*)?$ {
       root /var/www/html;
       try_files $uri $uri/ /$1/index.html;
   }
   ```
   `/consent-api/` is not affected (it has its own `location /consent-api/`).

The SMS link is then `https://<host>/consent/<consentId>`, for example `https://uatamrit.piramalswasthya.org/consent/<consentId>`. The page and Consent-API share the host, so no CORS setup is needed.

Consent-API must allow these calls without an AMRIT staff login (send and verify OTP, then the consent lookup and list for that verified OTP), and must check that the mobile number belongs to the consent's patient before sending an OTP.

## How it is built

- Angular 20, standalone components, signals, zoneless; Tailwind CSS 4; Common-UI (ZardUI).
- `src/app/core/api/`: `ConsentApi` (the interface), `HttpConsentApi` (Consent-API) and `MockConsentApi`. `environment.useMockApi` picks one.
- `src/app/core/session/`: the Consent ID from the link, the OTP step and the verified visit (patient and OTP challenge), kept in `sessionStorage`, so closing the tab signs the beneficiary out. The visit ends on its own after 15 minutes.
- `src/app/core/i18n/`: UI text in `strings.en.ts`, `strings.hi.ts` and `strings.as.ts`. The compiler fails the build if a language misses a key. To add a language, add `strings.<code>.ts` and list it in `i18n.service.ts`. The consent texts themselves come from the server in the chosen language.
- `src/app/pages/`: the patient pages: identify (mobile number) → OTP → all consents → consent details → withdraw, plus Help. Their shell is `self-layout.ts`.

Write UI text for someone reading on a phone, possibly in a second language: short sentences and no legal terms. Have Hindi and Assamese changes reviewed by a native speaker.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
