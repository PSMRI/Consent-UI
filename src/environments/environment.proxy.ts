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

// Used only by `ng serve` against a real Consent-API (npm start, start:local, start:dev, start:uat).
// The browser calls /consent-api/ on the dev server, which forwards to the server in proxy/*.mjs.

export const environment = {
  production: false,
  /** Same-origin path; the dev-server proxy forwards it to the real Consent-API. */
  consentAPI: '/consent-api/',
  /** Serve every call from the in-browser mock instead of the backend (no server needed). */
  useMockApi: false,
  /** Grievance contact shown on the Help page. */
  centralGrievance: {
    officerName: 'Grievance Officer, PSMRI',
    phone: '',
    email: '',
    address: '',
    officeHours: '',
  },
};
