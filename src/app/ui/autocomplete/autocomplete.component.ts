import { Component, Input, Output, EventEmitter, signal, computed, ElementRef, HostListener, OnDestroy, forwardRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { Subject, Subscription, from } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap, catchError, of } from 'rxjs';

import { IconComponent } from './../../shared/icon/icon.component';

export interface HighlightSegment {
  text: string;
  isMatch: boolean;
}

export interface AutocompleteConfig {
  searchFn: (query: string) => Promise<any[]>;
  displayFn?: (item: any) => string;
  valueFn?: (item: any) => any;
  debounceMs?: number;
  minChars?: number;
}

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [IconComponent, CommonModule, ReactiveFormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true
    }
  ],
  template: `
  <div class="relative w-full" [class.min-w-0]="true">

    <!-- Input wrapper -->
    <div class="relative">
      @if (showSearchIcon) {
        <app-icon name="magnifying-glass" size="sm"
                  class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      }

      <input
        #inputEl
        [type]="'text'"
        [placeholder]="placeholder"
        [disabled]="disabled"
        [value]="query()"
        (input)="onInput($event)"
        (focus)="onFocus()"
        (keydown)="onKeyDown($event)"
        (blur)="onBlur()"
        role="combobox"
        [attr.aria-expanded]="showDropdown()"
        [attr.aria-controls]="listboxId"
        [attr.aria-activedescendant]="activeIndex() >= 0 ? optionId(activeIndex()) : null"
        [attr.aria-autocomplete]="'list'"
        class="w-full py-2.5 bg-white border rounded-lg text-sm text-gray-800 placeholder-gray-400 transition-all
               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        [class.pl-9]="showSearchIcon"
        [class.pl-3]="!showSearchIcon"
        [class.pr-9]="hasClearOrIndicator()"
        [class.pr-3]="!hasClearOrIndicator()"
        [class.border-gray-200]="!disabled"
        [class.border-gray-100]="disabled"
        [class.bg-gray-50]="disabled"
        [class.cursor-not-allowed]="disabled"
        [class.opacity-60]="disabled" />

      <!-- Loading spinner -->
      @if (isLoading() && !disabled) {
        <div class="absolute right-3 top-1/2 -translate-y-1/2">
          <svg class="animate-spin w-4 h-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
        </div>
      }

      <!-- Clear button -->
      @if (query() && !isLoading() && !disabled) {
        <button type="button"
                (click)="clear()"
                (mousedown)="$event.preventDefault()"
                class="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Clear search">
          <app-icon name="x-mark" size="sm" />
        </button>
      }
    </div>

    <!-- Dropdown -->
    @if (showDropdown()) {
      <div class="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-72">

        <!-- Loading -->
        @if (isLoading()) {
          <div class="flex items-center justify-center gap-2 px-4 py-6 text-sm text-gray-500">
            <svg class="animate-spin w-4 h-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            <span>Searching...</span>
          </div>
        }

        <!-- Error -->
        @if (hasError() && !isLoading()) {
          <div class="flex flex-col items-center justify-center px-4 py-8 text-gray-400">
            <app-icon name="x-mark" size="lg" class="mb-2 opacity-40" />
            <span class="text-sm">Something went wrong. Please try again.</span>
          </div>
        }

        <!-- No results -->
        @if (!isLoading() && !hasError() && items().length === 0 && query().trim().length >= minChars) {
          <div class="flex flex-col items-center justify-center px-4 py-8 text-gray-400">
            <app-icon name="magnifying-glass" size="lg" class="mb-2 opacity-40" />
            <span class="text-sm">{{ noResultsMessage }}</span>
          </div>
        }

        <!-- Items list -->
        @if (!isLoading() && !hasError() && items().length > 0) {
          <ul [id]="listboxId"
              role="listbox"
              class="max-h-60 overflow-y-auto py-1 divide-y divide-gray-50">
            @for (item of items(); track trackByFn($index, item)) {
              <li [id]="optionId($index)"
                  role="option"
                  [attr.data-active]="activeIndex() === $index ? 'true' : null"
                  [attr.aria-selected]="activeIndex() === $index"
                  (click)="selectItem(item)"
                  (mouseenter)="onItemHover($index)"
                  class="flex items-center px-4 py-2.5 cursor-pointer transition-colors text-sm"
                  [class.bg-blue-50]="activeIndex() === $index"
                  [class.text-blue-700]="activeIndex() === $index"
                  [class.text-gray-700]="activeIndex() !== $index"
                  [class.hover:bg-gray-50]="activeIndex() !== $index">
                @for (seg of highlight(displayItem(item)); track $index) {
                  @if (seg.isMatch) {
                    <span class="font-semibold text-blue-600">{{ seg.text }}</span>
                  } @else {
                    <span>{{ seg.text }}</span>
                  }
                }
              </li>
            }
          </ul>
        }
      </div>
    }
  </div>
  `
})
export class AutocompleteComponent implements OnDestroy, ControlValueAccessor {
  @Input() placeholder = 'Search...';
  @Input() disabled = false;
  @Input() noResultsMessage = 'No results found';
  @Input() minChars = 0;
  @Input() showSearchIcon = true;
  @Input() debounceMs = 300;
  @Input() trackByFn: (index: number, item: any) => any = (_i: number, item: any) => item;

  @Input() set config(c: AutocompleteConfig) {
    this._config.set(c);
    if (c.searchFn) {
      this.setupSearch(c.searchFn);
    }
  }

  @Input() set searchFn(fn: (query: string) => Promise<any[]>) {
    this.setupSearch(fn);
  }

  @Output() itemSelected = new EventEmitter<any>();

  private _config = signal<AutocompleteConfig | null>(null);

  // ── ControlValueAccessor ──────────────────────────
  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: any): void {
    if (value === null || value === undefined) {
      this.query.set('');
    } else {
      const fn = this._config()?.displayFn || this.displayItem;
      this.query.set(fn(value));
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // ── Reactive search with RxJS ─────────────────────
  private searchSubject = new Subject<string>();
  private searchSub?: Subscription;

  query = signal('');
  isOpen = signal(false);
  activeIndex = signal(-1);
  isLoading = signal(false);
  hasError = signal(false);
  items = signal<any[]>([]);

  private _displayFn: (item: any) => string = (item: any) => String(item ?? '');
  private _valueFn: (item: any) => any = (item: any) => item;
  private _searchFn?: (query: string) => Promise<any[]>;

  readonly listboxId = `autocomplete-listbox-${nextId++}`;

  showDropdown = computed(() => {
    const q = this.query().trim();
    return this.isOpen() && (this.isLoading() || this.hasError() || this.items().length > 0 || q.length >= this.minChars);
  });

  hasClearOrIndicator = computed(() => this.query() !== '' && !this.disabled);

  displayItem = (item: any): string => this._displayFn(item);

  optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  constructor(private elRef: ElementRef) {}

  private setupSearch(fn: (query: string) => Promise<any[]>): void {
    this._searchFn = fn;
    this.searchSub?.unsubscribe();
    this.searchSub = this.searchSubject.pipe(
      debounceTime(this.debounceMs),
      distinctUntilChanged(),
      tap(() => {
        this.isLoading.set(true);
        this.hasError.set(false);
      }),
      switchMap((query: string) => {
        const trimmed = query.trim();
        if (trimmed.length < this.minChars) {
          this.isLoading.set(false);
          this.items.set([]);
          const config = this._config();
          if (config?.searchFn) {
            this._searchFn = config.searchFn;
          }
          return of([]);
        }
        return from(fn(trimmed)).pipe(
          catchError(() => {
            this.hasError.set(true);
            this.items.set([]);
            return of([]);
          }),
          tap(() => this.isLoading.set(false))
        );
      })
    ).subscribe(results => {
      this.items.set(results || []);
      this.isLoading.set(false);
      this.activeIndex.set(-1);
    });
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.activeIndex.set(-1);
    this.isOpen.set(true);

    if (this._searchFn) {
      this.searchSubject.next(value);
    }

    this.onChange(null);
  }

  onFocus(): void {
    if (!this.disabled) {
      this.isOpen.set(true);
    }
  }

  onBlur(): void {
    this.onTouched();
  }

  selectItem(item: any): void {
    const display = this._displayFn(item);
    this.query.set(display);
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.itemSelected.emit(item);

    const value = this._valueFn(item);
    this.onChange(value);
  }

  clear(): void {
    this.query.set('');
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.items.set([]);
    this.hasError.set(false);
    this.itemSelected.emit(null);
    this.onChange(null);
  }

  onKeyDown(event: KeyboardEvent): void {
    const currentItems = this.items();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (currentItems.length > 0) {
          this.activeIndex.update(i => (i < currentItems.length - 1 ? i + 1 : 0));
          this.scrollIntoView();
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (currentItems.length > 0) {
          this.activeIndex.update(i => (i > 0 ? i - 1 : currentItems.length - 1));
          this.scrollIntoView();
        }
        break;

      case 'Enter':
        event.preventDefault();
        if (this.activeIndex() >= 0 && this.activeIndex() < currentItems.length) {
          this.selectItem(currentItems[this.activeIndex()]);
        }
        break;

      case 'Escape':
        this.isOpen.set(false);
        this.activeIndex.set(-1);
        break;
    }
  }

  onItemHover(index: number): void {
    this.activeIndex.set(index);
  }

  private scrollIntoView(): void {
    requestAnimationFrame(() => {
      const active = this.elRef.nativeElement.querySelector('[data-active="true"]');
      if (active) {
        active.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  highlight(text: string): HighlightSegment[] {
    const q = this.query().trim();
    if (!q) return [{ text, isMatch: false }];
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.filter(p => p.length > 0).map(p => ({
      text: p,
      isMatch: p.toLowerCase() === q.toLowerCase()
    }));
  }
}

let nextId = 0;
