import { Component, inject, OnInit, signal } from '@angular/core';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { RolesService } from '@services/roles.service';
import { Role } from '@models';
import { RolesFormComponent } from './roles-form.component';

@Component({
  selector: 'app-roles-list',
  standalone: true,
  imports: [DataTableComponent, ButtonActionComponent, RolesFormComponent],
  templateUrl: './roles-list.component.html'
})
export class RolesListComponent implements OnInit {
  private rolesService = inject(RolesService);

  showForm = signal(false);
  editingRoleId = signal<number | null>(null);

  columns: TableColumn<Role>[] = [
    { key: 'roleName', label: 'Rol', sortable: true, filterable: true },
    { key: 'description', label: 'Descripción', sortable: true, filterable: true },
    { key: 'isActive', label: 'Estado', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
    { key: 'createdAt', label: 'Fecha Creación', sortable: true }
  ];

  displayData = signal<any[]>([]);

  ngOnInit() {
    this.loadRoles();
  }

  private async loadRoles() {
    try {
      await this.rolesService.loadAll();
      const roles = this.rolesService.roles().map(r => ({
        ...r,
        isActive: r.isActive ? 'Activo' : 'Inactivo',
        createdAt: new Date(r.createdAt).toLocaleDateString('es-ES')
      }));
      this.displayData.set(roles);
    } catch {
      ToastService.error('Error', 'No se pudieron cargar los roles');
    }
  }

  openCreateModal(): void {
    this.editingRoleId.set(null);
    this.showForm.set(true);
  }

  openEditModal(id: number): void {
    this.editingRoleId.set(id);
    this.showForm.set(true);
  }

  onEditFromTable(row: any): void {
    if (row.id) {
      this.openEditModal(row.id);
    }
  }

  onDeactivateFromTable(row: any): void {
    if (row.id) {
      this.onDeactivate(row.id);
    }
  }

  async onDeactivate(id: number): Promise<void> {
    try {
      await this.rolesService.deactivate(id);
      ToastService.warning('Rol Desactivado', 'El rol ha sido desactivado.');
      this.loadRoles();
    } catch {
      ToastService.error('Error', 'No se pudo desactivar el rol.');
    }
  }

  onFormClosed(success: boolean): void {
    this.showForm.set(false);
    if (success) {
      this.loadRoles();
    }
  }
}
