
import { Component, Input, Output, EventEmitter, signal, computed, ElementRef, HostListener, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableColumn, SortDirection } from './table.model';
import { DataTableFilterComponent } from './data-table-filter.component';
import { IconComponent } from '../../shared/icon/icon.component';



export interface TableActions {
  view?: boolean;
  edit?: boolean;
  deactivate?: boolean;
}

export interface WithId {
  id: string | number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, IconComponent, DataTableFilterComponent],
  templateUrl: './data-table.component.html'
})
export class DataTableComponent<T extends WithId> {
  data = input<T[]>([]);
  @Input() columns: TableColumn<T>[] = [];
  @Input() placeholder = 'Search all columns...';
  @Input() showGlobalSearch = true;
  @Input() rowKey: keyof T & string = 'id';

  @Output() rowClick = new EventEmitter<T>();
  @Output() view = new EventEmitter<T>();
  @Output() edit = new EventEmitter<T>();
  @Output() deactivate = new EventEmitter<T>();


  // State
  sortKey = signal<keyof T & string | null>(null);
  sortDir = signal<SortDirection>(null);
  globalQuery = signal('');
  colQueries = signal<Record<string, string>>({});

   // NUEVA CONFIGURACIÓN: Acciones opcionales
  actions = input<TableActions>({});

  
  // NEW: Tracks which column filter popover is currently open
  activeFilterCol = signal<string | null>(null);

  constructor(private elRef: ElementRef) {}

  // NEW: Close popover on outside click
 hasActions = computed(() => {
    const a = this.actions();
    return a.view || a.edit || a.deactivate;
  });


 
  updateColQueryValue(key: string, value: string): void {
  this.colQueries.update(prev => ({
    ...prev,
    [key]: value
  }));
}

clearColFilter(key: string): void {
  this.updateColQueryValue(key, '');
  this.activeFilterCol.set(null);
}

  // Computed: Filtered + Sorted Data
  processedData = computed(() => {
    let result = [...this.data()];

    const gq = this.globalQuery().trim().toLowerCase();
    if (gq) {
      result = result.filter(item => {
        return this.columns.some(col => 
          String(item[col.key] ?? '').toLowerCase().includes(gq)
        );
      });
    }

    const cq = this.colQueries();
    const activeColFilters = Object.entries(cq).filter(([_, val]) => val.trim() !== '');
    
    if (activeColFilters.length > 0) {
      result = result.filter(item => {
        return activeColFilters.every(([key, query]) => {
          return String(item[key as keyof T] ?? '').toLowerCase().includes(query.trim().toLowerCase());
        });
      });
    }

    const sk = this.sortKey();
    const sd = this.sortDir();
    
    if (sk && sd) {
      result.sort((a, b) => {
        const valA = a[sk];
        const valB = b[sk];
        if (valA === valB) return 0;
        let comparison = 0;
        if (typeof valA === 'number' && typeof valB === 'number') {
          comparison = valA - valB;
        } else {
          comparison = String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
        }
        return sd === 'desc' ? comparison * -1 : comparison;
      });
    }
    return result;
  });

  onSort(key: keyof T & string): void {
    const currentKey = this.sortKey();
    const currentDir = this.sortDir();
    if (currentKey === key) {
      if (currentDir === 'asc') this.sortDir.set('desc');
      else if (currentDir === 'desc') this.sortDir.set(null);
      else this.sortDir.set('asc');
      if (this.sortDir() === null) this.sortKey.set(null);
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  // NEW: Toggle specific column popover
  toggleFilter(key: string, event: Event): void {
    event.stopPropagation(); // Prevent document click from closing it immediately
    this.activeFilterCol.update(current => current === key ? null : key);
  }

  updateGlobalQuery(event: Event): void {
    this.globalQuery.set((event.target as HTMLInputElement).value);
  }

  clearFilters(): void {
    this.globalQuery.set('');
    this.colQueries.set({});
    this.activeFilterCol.set(null); // Close popovers too
  }

  hasActiveFilters = computed(() => {
    if (this.globalQuery().trim() !== '') return true;
    return Object.values(this.colQueries()).some(val => val.trim() !== '');
  });

  getAlignClasses(align?: string): string {
    switch (align) {
      case 'center': return 'text-center';
      case 'right': return 'text-right';
      default: return 'text-left';
    }
  }
}