#!/usr/bin/env node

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

const fs = require('fs');
const path = require('path');

const ejs = require('ejs');

const environmentFilesDirectory = path.join(__dirname, '../src/environments');

const environmentTemplate = fs.readFileSync(path.join(environmentFilesDirectory, 'environment.ci.ts.template'), {
  encoding: 'utf-8',
});

const defaultEnvValues = {
  CONSENT_API_BASE: '',
  GRIEVANCE_OFFICER_NAME: 'Grievance Officer, PSMRI',
  GRIEVANCE_PHONE: '',
  GRIEVANCE_EMAIL: '',
  GRIEVANCE_ADDRESS: '',
  GRIEVANCE_OFFICE_HOURS: '',
};

// Real process.env values (set by the deploy pipeline per environment) win
// over the defaults above. Only the keys above are read.
const templateValues = {};
for (const key of Object.keys(defaultEnvValues)) {
  const value = process.env[key] !== undefined ? process.env[key] : defaultEnvValues[key];
  templateValues[key] = JSON.stringify(String(value));
}

fs.writeFileSync(
  path.join(environmentFilesDirectory, 'environment.ci.ts'),
  ejs.render(environmentTemplate, templateValues),
);

// The `ci` configuration swaps environment.ts for environment.ci.ts at bundle
// time, but TypeScript resolves `@env/environment` to environment.ts first, so
// the (git-ignored) file must exist on disk. Its content is never used.
const placeholderEnvironmentPath = path.join(environmentFilesDirectory, 'environment.ts');
if (!fs.existsSync(placeholderEnvironmentPath)) {
  fs.writeFileSync(placeholderEnvironmentPath, '');
}

process.exit(0);
