# Consent-UI

The AMRIT beneficiary consent portal. After a beneficiary gives consent at a visit, they get an SMS with a Consent ID and a link to this app. Here they can:

- **see** what they agreed to: each purpose, what data is collected, how long it is kept, and who it is shared with, in English or Hindi;
- **withdraw** consent for any purpose the program allows to be withdrawn (Admin-UI > Consent Purposes > "Withdrawable"), and get an SMS confirming it;
- **find** the grievance officer's contact and their rights under the DPDP Act, 2023.

Sign-in uses the Consent ID, the mobile number and a one-time password (OTP). There are no AMRIT user accounts. The consent texts, purposes and grievance contact are the ones admins set in Admin-UI (Consent Configuration).

The backend endpoints do not exist yet. Until they do, the app runs on an in-browser mock. The proposed contract, including the SMS texts, is in [docs/api-contract.md](docs/api-contract.md).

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

With `environment.mock.ts` (or `npm run start:mock`), no backend is needed:

- Any Consent ID (e.g. `CN-2026-000123`) and any 10-digit mobile number starting 6–9.
- OTP `123456` signs in. A different OTP shows "wrong OTP" with tries left (3 tries); `000000` shows "OTP expired".
- Consent ID `CN-LIMIT` shows the rate-limit message.
- Withdrawals last until you reload the page.

### Shared UI (Common-UI submodule)

Buttons and inputs come from [Common-UI](https://github.com/PSMRI/Common-UI) (`angular-zard-migration` branch), checked out at `Common-UI/` and imported as `@common-ui/*`. If you cloned without `--recurse-submodules`:

```bash
git submodule update --init --recursive
```

## Environments

`src/environments/environment.ts` is git-ignored (AMRIT convention). Copy the one you need:

| File | Use |
| --- | --- |
| `environment.mock.ts` | No backend; mock API |
| `environment.local.ts` | Common-API on `localhost:8083` |
| `environment.dev.ts` | Dev server |
| `environment.test.ts` | UAT |
| `environment.prod.ts` | Production fallback |
| `environment.ci.ts.template` | Rendered by `npm run build-ci` from env vars: `COMMON_API_BASE`, `GRIEVANCE_OFFICER_NAME`, `GRIEVANCE_PHONE`, `GRIEVANCE_EMAIL`, `GRIEVANCE_ADDRESS`, `GRIEVANCE_OFFICE_HOURS` |

The `centralGrievance` contact is shown on the Help page before sign-in. After sign-in, the beneficiary's own project contact is used.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Dev server with `environment.ts` |
| `npm run start:mock` | Dev server on the mock API |
| `npm run build-ci` | Production build from env vars (used by CI and deploys) |
| `npm run test:ci` | Unit tests once, headless Chrome |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

When deploying under a sub-path, build with `--base-href /consent/` to match the link in the SMS.

## How it is built

- Angular 20, standalone components, signals, zoneless; Tailwind CSS 4; Common-UI (ZardUI).
- `src/app/core/api/`: `ConsentApi` (the interface), `HttpConsentApi` (Common-API) and `MockConsentApi`. `environment.useMockApi` picks one.
- `src/app/core/session/`: the OTP step and the session token, kept in `sessionStorage`, so closing the tab signs the beneficiary out. The session also ends on its own when the server's expiry passes.
- `src/app/core/i18n/`: UI text in `strings.en.ts` and `strings.hi.ts`. The compiler fails the build if a language misses a key. To add a language, add `strings.<code>.ts` and list it in `i18n.service.ts`. The consent texts themselves come from the server in the chosen language.
- `src/app/pages/`: identify → OTP → consent details → withdraw, plus Help.

Write UI text for someone reading on a phone, possibly in a second language: short sentences and no legal terms. Have Hindi changes reviewed by a native speaker.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
