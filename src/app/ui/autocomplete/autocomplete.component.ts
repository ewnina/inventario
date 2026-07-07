import { Component, Input, Output, EventEmitter, signal, computed, ElementRef, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from './../../shared/icon/icon.component';



export interface HighlightSegment {
  text: string;
  isMatch: boolean;
}

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [IconComponent, CommonModule],
  template: `
  <div class="relative w-full">

  <!-- Input -->
  <div class="relative">
    <app-icon name="magnifying-glass" size="sm"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />

    <input [type]="'text'"
           [placeholder]="placeholder"
           [disabled]="disabled"
           [value]="query()"
           (input)="onInput($event)"
           (focus)="onFocus()"
           (keydown)="onKeyDown($event)"
           class="w-full pl-9 pr-9 py-2.5 bg-white border rounded-lg text-sm text-gray-800 placeholder-gray-400 transition-all
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
           [class.border-gray-200]="!disabled"
           [class.border-gray-100]="disabled"
           [class.bg-gray-50]="disabled"
           [class.cursor-not-allowed]="disabled"
           [class.opacity-60]="disabled" />

    <!-- Clear button -->
    @if (query() && !disabled) {
      <button (click)="clear()"
              class="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-600 transition-colors">
        <app-icon name="x-mark" size="sm" />
      </button>
    }
  </div>

  <!-- Dropdown -->
  @if (showDropdown()) {
    <div class="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">

      <!-- Loading -->
      @if (loading) {
        <div class="flex items-center justify-center gap-2 px-4 py-6 text-sm text-gray-500">
          <svg class="animate-spin w-4 h-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          <span>Searching...</span>
        </div>
      }

      <!-- No results -->
      @if (!loading && filteredItems().length === 0) {
        <div class="flex flex-col items-center justify-center px-4 py-8 text-gray-400">
          <app-icon name="magnifying-glass" size="lg" class="mb-2 opacity-40" />
          <span class="text-sm">{{ noResultsMessage }}</span>
        </div>
      }

      <!-- Items list -->
      @if (!loading && filteredItems().length > 0) {
        <ul class="max-h-60 overflow-y-auto py-1 divide-y divide-gray-50">
          @for (item of filteredItems(); track $index) {
            <li [attr.data-active]="activeIndex() === $index ? 'true' : null"
                (click)="selectItem(item)"
                (mouseenter)="onItemHover($index)"
                class="flex items-center px-4 py-2.5 cursor-pointer transition-colors text-sm"
                [class.bg-blue-50]="activeIndex() === $index"
                [class.text-blue-700]="activeIndex() === $index"
                [class.text-gray-700]="activeIndex() !== $index"
                [class.hover:bg-gray-50]="activeIndex() !== $index">
              @for (seg of highlight(displayFn(item)); track $index) {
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
export class AutocompleteComponent implements OnDestroy {
  @Input() items: any[] = [];
  @Input() displayFn: (item: any) => string = (item: any) => String(item);
  @Input() filterFn: (item: any, query: string) => boolean = (item: any, query: string) =>
  String(item).toLowerCase().includes(query.toLowerCase());
  @Input() placeholder = 'Search...';
  @Input() loading = false;
  @Input() debounceMs = 300;
  @Input() disabled = false;
  @Input() noResultsMessage = 'No results found';
  @Input() minChars = 0;

  @Output() itemSelected = new EventEmitter<any>();
  @Output() searchChanged = new EventEmitter<string>();

  query = signal('');
  isOpen = signal(false);
  activeIndex = signal(-1);
  private debounceTimer: any = null;

  filteredItems = computed(() => {
    const q = this.query().trim();
    if (q.length < this.minChars) return this.items;
    return this.items.filter(item => this.filterFn(item, q));
  });

  showDropdown = computed(() => {
    return this.isOpen() && (this.filteredItems().length > 0 || this.loading || (this.query().trim().length >= this.minChars));
  });

  constructor(private elRef: ElementRef) {}

  ngOnDestroy(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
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

    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.searchChanged.emit(value.trim());
    }, this.debounceMs);
  }

  onFocus(): void {
    if (!this.disabled) {
      this.isOpen.set(true);
    }
  }

  selectItem(item: any): void {
    const display = this.displayFn(item);
    this.query.set(display);
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.itemSelected.emit(item);
  }

  clear(): void {
    this.query.set('');
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.searchChanged.emit('');
    this.itemSelected.emit(null);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.showDropdown()) return;

    const items = this.filteredItems();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.update(i => (i < items.length - 1 ? i + 1 : 0));
        this.scrollIntoView();
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update(i => (i > 0 ? i - 1 : items.length - 1));
        this.scrollIntoView();
        break;
      case 'Enter':
        event.preventDefault();
        if (this.activeIndex() >= 0 && this.activeIndex() < items.length) {
          this.selectItem(items[this.activeIndex()]);
        }
        break;
      case 'Escape':
        this.isOpen.set(false);
        break;
    }
  }

  private scrollIntoView(): void {
    requestAnimationFrame(() => {
      const active = this.elRef.nativeElement.querySelector('[data-active="true"]');
      if (active) active.scrollIntoView({ block: 'nearest' });
    });
  }

  highlight(text: string): HighlightSegment[] {
    const q = this.query().trim();
    if (!q) return [{ text, isMatch: false }];
    const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.filter(p => p.length > 0).map(p => ({
      text: p,
      isMatch: p.toLowerCase() === q.toLowerCase()
    }));
  }

  onItemHover(index: number): void {
    this.activeIndex.set(index);
  }
}