import { Component, OnInit, inject, signal } from '@angular/core';
import { ButtonActionComponent, DataTableComponent, PaginationComponent } from '@ui/index';
import { ParentOrgsFormComponent } from './parent-orgs-form.component';
import { ParentOrgsService } from '@services/index';
import { ParentOrg } from '@models';
import { TableColumn } from '@ui/data-table/table.model';

@Component({
  selector: 'app-parent-orgs-list',
  standalone: true,
  imports: [DataTableComponent, PaginationComponent, ButtonActionComponent, ParentOrgsFormComponent],
  templateUrl: './parent-orgs-list.component.html'
})
export class ParentOrgsListComponent implements OnInit {
  private parentsService = inject(ParentOrgsService);

  parents = this.parentsService.parentOrgs;
  meta = this.parentsService.meta;
  loading = this.parentsService.loading;

  currentPage = signal(1);
  pageSize = 10;

  showForm = signal(false);
  editingParentId = signal<number | null>(null);

  columns: TableColumn<ParentOrg>[] = [
    { key: 'parentName', label: 'Parent', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
  ];

  async ngOnInit(): Promise<void> {
    await this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    this.currentPage.set(page);
    await this.parentsService.loadPaginated({ page, limit: this.pageSize });
  }

  openCreateModal(): void {
    this.editingParentId.set(null);
    this.showForm.set(true);
  }

  onRowClick(parentOrg: ParentOrg): void {
    this.editingParentId.set(parentOrg.id);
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
    await this.parentsService.deactivate(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }

  async onDelete(id: number): Promise<void> {
    await this.parentsService.remove(id);
    this.showForm.set(false);
    await this.loadPage(this.currentPage());
  }
}