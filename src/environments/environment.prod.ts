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
  /** Base URL of Common-API, which serves the public consent endpoints (docs/api-contract.md). */
  commonAPI: '',
  /** Serve every call from the in-browser mock instead of the backend (no server needed). */
  useMockApi: false,
  /**
   * Shown on the Help page before the beneficiary signs in, when we do not yet
   * know their project. After sign-in the project's own contact (set in
   * Admin-UI > Consent Message > Grievance contact) is shown instead.
   */
  centralGrievance: {
    officerName: 'Grievance Officer, PSMRI',
    phone: '',
    email: '',
    address: '',
    officeHours: '',
  },
};
