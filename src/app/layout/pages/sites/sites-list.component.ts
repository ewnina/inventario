import { Component, OnInit, inject, signal } from '@angular/core';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { SitesFormComponent } from './sites-form.component';
import { SitesService } from '@services/index';
import { Site } from '@models';
import { TableColumn } from '@ui/data-table/table.model';

@Component({
  selector: 'app-sites-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, SitesFormComponent],
  templateUrl: './sites-list.component.html'
})
export class SitesListComponent implements OnInit {
  private sitesService = inject(SitesService);

  sites = this.sitesService.sites;
  meta = this.sitesService.meta;
  loading = this.sitesService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingSiteId = signal<number | null>(null);

  columns: TableColumn<Site>[] = [
    { key: 'siteName', label: 'Sitio', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.sitesService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingSiteId.set(null);
    this.showForm.set(true);
  }

  onRowClick(site: Site): void {
    this.editingSiteId.set(site.id);
    this.showForm.set(true);
  }

  async onFormClosed(dataChanged: boolean): Promise<void> {
    this.showForm.set(false);
    if (dataChanged) {
      await this.loadPage(this.currentPage());
    }
  }

  async onDeactivate(id: number): Promise<void> {
    await this.sitesService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.sitesService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}