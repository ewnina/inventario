import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../shared';




@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <nav [attr.aria-label]="ariaLabel" class="flex flex-col sm:flex-row items-center justify-between gap-4 py-3">
  
        <!-- Texto informativo -->
        <p class="text-sm text-gray-500 order-2 sm:order-1">
            Mostrando <span class="font-medium text-gray-700">{{ startItem }}</span> a 
            <span class="font-medium text-gray-700">{{ endItem }}</span> de 
            <span class="font-medium text-gray-700">{{ totalItems }}</span> resultados
        </p>

        <!-- Botones -->
        <div class="flex items-center gap-1 order-1 sm:order-2">
            
            <!-- Anterior -->
            <button (click)="goToPage(currentPage - 1)" 
                    class="relative inline-flex items-center justify-center w-9 h-9 text-sm rounded-lg border transition-colors"
                    [class.text-gray-700.bg-white.border-gray-300.hover:bg-gray-50]="currentPage > 1"
                    [class.text-gray-300.bg-gray-50.border-gray-200.cursor-not-allowed]="currentPage <= 1"
                    [disabled]="currentPage <= 1"
                    aria-label="Página anterior">
            <app-icon name="chevron-left" size="sm" />
            </button>

            <!-- Páginas -->
            @for (page of pages; track $index) {
            @if (page === '...') {
                <span class="relative inline-flex items-center justify-center w-9 h-9 text-sm text-gray-400" aria-hidden="true">
                ...
                </span>
            } @else {
                <button (click)="goToPage(page)" 
                        [attr.aria-label]="'Página ' + page"
                        [attr.aria-current]="currentPage === page ? 'page' : null"
                        class="relative inline-flex items-center justify-center w-9 h-9 text-sm font-medium rounded-lg border transition-colors"
                        [class.text-white.bg-blue-600.border-blue-600]="currentPage === page"
                        [class.text-gray-700.bg-white.border-gray-300.hover:bg-gray-50]="currentPage !== page">
                {{ page }}
                </button>
            }
            }

            <!-- Siguiente -->
            <button (click)="goToPage(currentPage + 1)" 
                    class="relative inline-flex items-center justify-center w-9 h-9 text-sm rounded-lg border transition-colors"
                    [class.text-gray-700.bg-white.border-gray-300.hover:bg-gray-50]="currentPage < totalPages"
                    [class.text-gray-300.bg-gray-50.border-gray-200.cursor-not-allowed]="currentPage >= totalPages"
                    [disabled]="currentPage >= totalPages"
                    aria-label="Página siguiente">
            <app-icon name="chevron-right" size="sm" />
            </button>
        </div>

    </nav>
  `
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Input() ariaLabel = 'Paginación';

  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize) || 1;
  }

  get startItem(): number {
    return this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  // Genera el array de números y elipsis inteligente (Ej: 1 ... 4 5 6 ... 20)
  get pages(): (number | '...')[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const pages: (number | '...')[] = [];

    // Si son 7 páginas o menos, muestra todas
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }

    // Siempre mostrar la primera
    pages.push(1);

    // Elipsis izquierdo
    if (current > 3) {
      pages.push('...');
    }

    // Rango central alrededor de la página actual
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // Elipsis derecho
    if (current < total - 2) {
      pages.push('...');
    }

    // Siempre mostrar la última
    if (total > 1) {
      pages.push(total);
    }

    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}