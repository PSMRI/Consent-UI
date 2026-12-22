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

import { computed, Directive, input } from '@angular/core';
import { twMerge } from 'tailwind-merge';

const BASE =
  'flex h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base md:text-sm ' +
  'shadow-xs outline-none transition-colors placeholder:text-muted-foreground ' +
  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ' +
  'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40 ' +
  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50';

/**
 * Styles a native <input> or <textarea> as the Common-UI (ZardUI) input it replaces. Forms bind
 * to the element as usual; classes on the element win over the defaults.
 */
@Directive({
  selector: 'input[z-input], textarea[z-input]',
  host: { '[class]': 'classes()' },
})
export class InputDirective {
  readonly class = input('');

  protected readonly classes = computed(() => twMerge(BASE, this.class()));
}
