import { Component, Input, Output, EventEmitter, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../shared/icon/icon.component';

type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost';
type Size = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button-action',
  standalone: true,
  imports: [IconComponent, CommonModule],
  template: `
      <button [type]="type"
            [class]="classes"
            [disabled]="disabled || loading"
            (click)="onClick($event)"
            [attr.aria-label]="iconOnly ? label : null">

  <!-- Loading spinner -->
  @if (loading) {
    <svg class="animate-spin shrink-0" [class]="iconOnly ? 'w-4 h-4' : 'w-4 h-4'" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
    </svg>
  }

  @if (!loading) {
    @if (iconLeft) {
      <app-icon [name]="iconLeft" size="sm" class="shrink-0" />
    }
  }

  @if (!iconOnly && label) {
    <span [class.invisible]="loading">{{ label }}</span>
  }

  @if (!loading) {
    @if (iconRight) {
      <app-icon [name]="iconRight" size="sm" class="shrink-0" />
    }
  }
</button>`
})
export class ButtonActionComponent {
  @Input() label = '';
  @Input() variant: Variant = 'primary';
  @Input() size: Size = 'md';
  @Input() iconLeft = '';
  @Input() iconRight = '';
  @Input() iconOnly = false;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() fullWidth = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';

  @Output() buttonClick = new EventEmitter<Event>();

  private variantClasses: Record<Variant, string> = {
    primary:   'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm',
    secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-400 border border-gray-300',
    success:   'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 shadow-sm',
    danger:    'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm',
    warning:   'bg-yellow-500 text-gray-900 hover:bg-yellow-600 focus:ring-yellow-400 shadow-sm',
    ghost:     'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-800 focus:ring-gray-400'
  };

  private sizeClasses: Record<Size, string> = {
    xs: 'px-2 py-1 text-xs gap-1 rounded',
    sm: 'px-3 py-1.5 text-sm gap-1.5 rounded-md',
    md: 'px-4 py-2 text-sm gap-2 rounded-lg',
    lg: 'px-6 py-2.5 text-base gap-2.5 rounded-lg'
  };

  private iconOnlySizes: Record<Size, string> = {
    xs: 'p-1 rounded',
    sm: 'p-1.5 rounded-md',
    md: 'p-2 rounded-lg',
    lg: 'p-3 rounded-lg'
  };

  get classes(): string {
    const base = 'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2';
    const variant = this.variantClasses[this.variant];
    const size = this.iconOnly ? this.iconOnlySizes[this.size] : this.sizeClasses[this.size];
    const width = this.fullWidth ? 'w-full' : '';
    const state = this.disabled || this.loading ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'cursor-pointer';

    return `${base} ${variant} ${size} ${width} ${state}`;
  }

  onClick(event: Event): void {
    if (!this.disabled && !this.loading) {
      this.buttonClick.emit(event);
    }
  }
}