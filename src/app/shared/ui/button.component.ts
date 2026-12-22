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

import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { twMerge } from 'tailwind-merge';

export type ButtonType = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';

const BASE =
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent ' +
  'h-8 px-2.5 text-sm font-medium outline-none transition-all select-none ' +
  'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ' +
  'disabled:pointer-events-none disabled:opacity-50';

const TYPES: Record<ButtonType, string> = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/80',
  destructive: 'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:ring-destructive/20',
  outline: 'border-border bg-background hover:bg-muted hover:text-foreground',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  ghost: 'hover:bg-muted hover:text-foreground',
  link: 'text-primary underline-offset-4 hover:underline',
};

/**
 * The app's button, on a native <button> or <a>. Same selector, inputs and look as the
 * Common-UI (ZardUI) button it replaces; classes on the element win over the defaults.
 */
@Component({
  selector: 'button[z-button], a[z-button]',
  template: `
    @if (zLoading()) {
      <svg class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    }
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-busy]': 'zLoading() || null',
    '[attr.aria-disabled]': 'zDisabled() || null',
    '[attr.disabled]': 'zDisabled() ? "" : null',
  },
})
export class ButtonComponent {
  readonly zType = input<ButtonType>('default');
  readonly zFull = input(false, { transform: booleanAttribute });
  readonly zLoading = input(false, { transform: booleanAttribute });
  readonly zDisabled = input(false, { transform: booleanAttribute });
  readonly class = input('');

  protected readonly classes = computed(() =>
    twMerge(
      BASE,
      TYPES[this.zType()],
      this.zFull() && 'w-full',
      (this.zLoading() || this.zDisabled()) && 'pointer-events-none opacity-50',
      this.class(),
    ),
  );
}
