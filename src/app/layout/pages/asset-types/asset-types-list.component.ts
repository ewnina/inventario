import { Component, OnInit, inject, signal } from '@angular/core';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { AssetTypesFormComponent } from './asset-types-form.component';
import { AssetTypesService, BrandsService } from '@services/index';
import { AssetType, Brand } from '@models';
import { TableColumn } from '@ui/data-table/table.model';

@Component({
  selector: 'app-asset-types-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, AssetTypesFormComponent],
  templateUrl: './asset-types-list.component.html'
})
export class AssetTypesListComponent implements OnInit {
  private assetTypesService = inject(AssetTypesService);

  assetTypes = this.assetTypesService.assetTypes;
  meta = this.assetTypesService.meta;
  loading = this.assetTypesService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingAssetTypeId = signal<number | null>(null);

  columns: TableColumn<AssetType>[] = [
    { key: 'typeName', label: 'Tipo de Activo', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.assetTypesService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingAssetTypeId.set(null);
    this.showForm.set(true);
  }

  onRowClick(assetType: AssetType): void {
    this.editingAssetTypeId.set(assetType.id);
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
    await this.assetTypesService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.assetTypesService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}