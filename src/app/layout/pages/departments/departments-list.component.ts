import { Component, inject, OnInit, signal } from '@angular/core';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { DepartmentsService } from '@services/departments.service';

import { DepartmentsFormComponent } from './departments-form.component';
import { Department } from '@models';

@Component({
  selector: 'app-departments-list',
  standalone: true,
  imports: [DataTableComponent, ButtonActionComponent, DepartmentsFormComponent],
  templateUrl: './departments-list.component.html'
})
export class DepartmentsListComponent  implements OnInit {
  private departmentsService = inject(DepartmentsService);

  // Modal state
  showForm = signal(false);
   editingDepartmentId = signal<number | null>(null);

  // Table config
   columns: TableColumn<Department>[] = [
    { key: 'departmentName', label: 'Departamento', sortable: true, filterable: true },
    { key: 'parentName', label: 'Organización Padre', sortable: true, filterable: true },
    { key: 'manager', label: 'Encargado', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
  ];

  // Transform data for display (e.g., boolean to text, date formatting)
  displayData = signal<any[]>([]);

  ngOnInit() {
     this.loadUsers();
  }

  private async loadUsers() {
    try {
      await this.departmentsService.loadAll();

       // Map the data for friendly display in the table
      const departments = this.departmentsService.departments().map(u => ({
        ...u,
        isActive: u.isActive ? 'Activo' : 'Inactivo',
        createdAt: new Date(u.createdAt).toLocaleDateString('es-ES')
      }));

      console.log('Loaded users:', departments);

      this.displayData.set(departments);
    } catch (e) {
      ToastService.error('Error', 'No se pudieron cargar los usuarios');
    }
  }

  openCreateModal(): void {
    this.editingDepartmentId.set(null);
    this.showForm.set(true);
  }

  openEditModal(id: number): void {
    this.editingDepartmentId.set(id);
    this.showForm.set(true);
  }

    // NUEVOS MÉTODOS PARA LOS BOTONES DE LA TABLA
  onView(row: any): void {
    ToastService.info('Ver Usuario', `Viendo perfil de: ${row.displayName}`);
    // Aquí puedes abrir un modal de solo lectura en el futuro
  }

  onEditFromTable(row: any): void {
    // row.id existe porque usamos ...u en el map
    if (row.id) {
      this.openEditModal(row.id);
    }
  }

  onDeactivateFromTable(row: any): void {
    if (row.id) {
      this.onDeactivate(row.id);
    }
  }

  onRowClick(row: any): void {
    // Find the original department ID to pass to the edit modal
    const originalDepartment = this.departmentsService.departments().find(u => u.id === row.id);
    if (originalDepartment) {
      this.openEditModal(originalDepartment.id);
    }
  }

  async onDeactivate(id: number): Promise<void> {
    try {
      await this.departmentsService.deactivate(id);
      ToastService.warning('Departamento Desactivado', 'El departamento ha sido desactivado.');
      this.loadUsers();
    } catch (e) {
      ToastService.error('Error', 'No se pudo desactivar el departamento.');
    }
  }

  async onDelete(id: number): Promise<void> {
    try {
      await this.departmentsService.remove(id);
      ToastService.success('Eliminado', 'El departamento ha sido eliminado permanentemente.');
      this.loadUsers();
    } catch (e) {
      ToastService.error('Error', 'No se pudo eliminar el departamento.');
    }
  }

  onFormClosed(success: boolean): void {
    this.showForm.set(false);
    if (success) {
      this.loadUsers();
    }
  }
}