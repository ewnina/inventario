import { Component, OnInit, inject, signal } from '@angular/core';
import { VendorsService } from '@services/index';
import { DataTableComponent, PaginationComponent, ButtonActionComponent } from '@ui/index';
import { VendorsFormComponent } from './vendors-form.component';
import { Vendor } from '@models';
import { TableColumn } from '@ui/data-table/table.model';


@Component({
  selector: 'app-vendors-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, VendorsFormComponent],
  templateUrl: './vendors-list.component.html'
})
export class VendorsListComponent implements OnInit {
  private vendorsService = inject(VendorsService);

  vendors = this.vendorsService.vendors;
  meta = this.vendorsService.meta;
  loading = this.vendorsService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingVendorId = signal<number | null>(null);

  columns: TableColumn<Vendor>[] = [
    { key: 'vendorName', label: 'Proveedor', sortable: true, filterable: true },
    { key: 'email', label: 'Email', sortable: true, filterable: true },
    { key: 'phoneNumber', label: 'Teléfono', sortable: false, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.vendorsService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingVendorId.set(null);
    this.showForm.set(true);
  }

  onRowClick(vendor: Vendor): void {
    this.editingVendorId.set(vendor.id);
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
    await this.vendorsService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.vendorsService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}