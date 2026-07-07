import { Component, OnInit, inject, signal } from '@angular/core';
import { Model } from '@models';
import { ModelsService } from '@services/models.service';
import { TableColumn } from '@ui/data-table/table.model';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';

import { ModelsFormComponent } from './models-form.component';


@Component({
  selector: 'app-models-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, ModelsFormComponent],
  templateUrl: './models-list.component.html'
})
export class ModelsListComponent implements OnInit {
  private modelsService = inject(ModelsService);

  models = this.modelsService.models;
  meta = this.modelsService.meta;
  loading = this.modelsService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingModelId = signal<number | null>(null);

  columns: TableColumn<Model>[] = [
    { key: 'modelName', label: 'Modelo', sortable: true, filterable: true },
    { key: 'brandName', label: 'Marca', sortable: false, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
  
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.modelsService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingModelId.set(null);
    this.showForm.set(true);
  }

  onRowClick(model: Model): void {
    this.editingModelId.set(model.id);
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
    await this.modelsService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.modelsService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}