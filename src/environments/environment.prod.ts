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

// Production. Deployments build with the ci configuration, which overrides this file from environment.ci.ts.template.

export const environment = {
  production: true,
  /** Base URL of Consent-API (the service MMU and Admin-UI call for consents and OTPs), ending in a slash. */
  consentAPI: '',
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
