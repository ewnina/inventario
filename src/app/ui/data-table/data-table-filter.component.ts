import { Component, Input, Output, EventEmitter, ElementRef, HostListener } from '@angular/core';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-data-table-filter',
  standalone: true,
  imports: [IconComponent],
  template:`
    <div class="absolute top-full left-0 mt-1 w-60 bg-white rounded-lg shadow-xl border border-gray-200 z-50 p-3"
        (click)="$event.stopPropagation()">
    <label class="text-xs font-medium text-gray-500 block mb-1.5">Filter by {{ label }}</label>

    <input type="text"
            autofocus
            placeholder="Type to filter..."
            [value]="query"
            (input)="onInput($event)"
            class="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent" />

    @if (query) {
        <button (click)="onClear()"
                class="flex items-center gap-1 mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium">
        <app-icon name="x-mark" size="xs" />
        Clear filter
        </button>
    }
    </div>`
})
export class DataTableFilterComponent {
  @Input() label = '';
  @Input() query = '';

  @Output() queryChange = new EventEmitter<string>();
  @Output() clear = new EventEmitter<void>();
  @Output() closePopover = new EventEmitter<void>(); // 👈 nuevo

  constructor(private elRef: ElementRef) {}

  // ✅ Cierra al hacer click fuera del popover
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target as Node)) {
      this.closePopover.emit();
    }
  }

  // ✅ Cierra con Escape
  @HostListener('document:keydown.escape')
  onEscapeDown(): void {
    this.closePopover.emit();
  }

  onInput(event: Event): void {
    this.queryChange.emit((event.target as HTMLInputElement).value);
  }

  onClear(): void {
    this.clear.emit();
    this.closePopover.emit();
  }
}