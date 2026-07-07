import { Component, OnInit, inject, signal } from '@angular/core';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { BrandsFormComponent } from './brands-form.component';
import { BrandsService } from '@services/index';
import { Brand } from '@models';
import { TableColumn } from '@ui/data-table/table.model';

@Component({
  selector: 'app-brands-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, BrandsFormComponent],
  templateUrl: './brands-list.component.html'
})
export class BrandsListComponent implements OnInit {
  private brandsService = inject(BrandsService);

  brands = this.brandsService.brands;
  meta = this.brandsService.meta;
  loading = this.brandsService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingBrandId = signal<number | null>(null);

  columns: TableColumn<Brand>[] = [
    { key: 'brandName', label: 'Marca', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.brandsService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingBrandId.set(null);
    this.showForm.set(true);
  }

  onRowClick(brand: Brand): void {
    this.editingBrandId.set(brand.id);
    this.showForm.set(true);
  }

  async onFormClosed(dataChanged: boolean): Promise<void> {
    this.showForm.set(false);
    if (dataChanged) {
      await this.loadPage(this.currentPage());
    }
  }

   onDeactivateFromTable(row: any): void {
    if (row.id) {
      this.onDeactivate(row.id);
    }
  }

  async onDeactivate(id: number): Promise<void> {
    await this.brandsService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.brandsService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}