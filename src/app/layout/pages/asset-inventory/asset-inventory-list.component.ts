import { Component, OnInit, inject, signal } from '@angular/core';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { AssetInventoryFormComponent } from './asset-inventory-form.component';
import { AssetInventoryService } from '@services/index';
import { TableColumn } from '@ui/data-table/table.model';
import { AssetInventory } from '@models';


@Component({
  selector: 'app-asset-inventory-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, AssetInventoryFormComponent],
  templateUrl: './asset-inventory-list.component.html'
})
export class AssetInventoryListComponent implements OnInit {
  private inventoryService = inject(AssetInventoryService);

  inventory = this.inventoryService.inventory;
  meta = this.inventoryService.meta;
  loading = this.inventoryService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingInventoryId = signal<number | null>(null);

  columns: TableColumn<AssetInventory>[] = [
    { key: 'brandName', label: 'Marca', sortable: false, filterable: true },
    { key: 'modelName', label: 'Modelo', sortable: false, filterable: true },
    { key: 'siteName', label: 'Sitio', sortable: false, filterable: true },
    { key: 'locationName', label: 'Ubicación', sortable: false, filterable: true },
    { key: 'quantity', label: 'Cantidad', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.inventoryService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingInventoryId.set(null);
    this.showForm.set(true);
  }

  

  onRowClick(item: AssetInventory): void {
    this.editingInventoryId.set(item.id);
    this.showForm.set(true);
  }

  async onFormClosed(dataChanged: boolean): Promise<void> {
    this.showForm.set(false);
    if (dataChanged) {
      await this.loadPage(this.currentPage());
    }
  }

  async onDelete(id: number): Promise<void> {
    await this.inventoryService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async quickAdjust(item: AssetInventory, delta: number, event: Event): Promise<void> {
    event.stopPropagation(); // evita que abra el modal de edición al hacer click en el botón
    try {
      await this.inventoryService.adjustQuantity(item.id, delta);
      await this.loadPage(this.currentPage());
    } catch (err) {
      // el error de "stock insuficiente" del backend llega aquí si delta es negativo y no alcanza
      console.error(err);
    }
  }

  async onDeactivate(id: number): Promise<void> {
  await this.inventoryService.deactivate(id);
  this.showForm.set(false);
  await this.loadPage(this.currentPage());
}
}