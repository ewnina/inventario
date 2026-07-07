import { Component, OnInit, inject, signal } from '@angular/core';
import { Location } from '@models';
import { TableColumn } from '@ui/data-table/table.model';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { LocationsFormComponent } from './locations-form.component';
import { LocationsService } from '@services/locations.service';


@Component({
  selector: 'app-locations-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, LocationsFormComponent],
  templateUrl: './locations-list.component.html'
})
export class LocationsListComponent implements OnInit {
  private locationsService = inject(LocationsService);

  locations = this.locationsService.locations;
  meta = this.locationsService.meta;
  loading = this.locationsService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingLocationId = signal<number | null>(null);

  columns: TableColumn<Location>[] = [
    { key: 'locationName', label: 'Ubicación', sortable: true, filterable: true },
    { key: 'siteName', label: 'Sitio', sortable: false, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
  
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.locationsService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingLocationId.set(null);
    this.showForm.set(true);
  }

  onRowClick(model: Location): void {
    this.editingLocationId.set(model.id);
    this.showForm.set(true);
  }

  async onFormClosed(dataChanged: boolean): Promise<void> {
    this.showForm.set(false);
    if (dataChanged) {
      await this.loadPage(this.currentPage());
    }
  }

  async onDeactivate(id: number): Promise<void> {
    await this.locationsService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.locationsService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}