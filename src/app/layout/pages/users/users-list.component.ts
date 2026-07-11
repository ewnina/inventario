import { Component, inject, OnInit, signal } from '@angular/core';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { CardComponent } from '../../../ui/card/card.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { UsersService } from '@services/users.service';
import { User } from '../../../models/user.model';
import { UsersFormComponent } from './users-form.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [DataTableComponent, ButtonActionComponent, UsersFormComponent],
  templateUrl: './users-list.component.html'
})
export class UsersListComponent implements OnInit {
  private usersService = inject(UsersService);

  // Modal state
  showForm = signal(false);
  editingUserId = signal<number | null>(null);

  // Table config
  columns: TableColumn<User>[] = [
    { key: 'userName', label: 'Usuario', sortable: true, filterable: true },
    { key: 'displayName', label: 'Nombre Completo', sortable: true, filterable: true },
    { key: 'email', label: 'Email', sortable: true, filterable: true },
    { key: 'isActive', label: 'Estado', sortable: true },
    { key: 'createdBy', label: 'Creado por', sortable: true },
    { key: 'updatedBy', label: 'Modificado por', sortable: true },
    { key: 'createdAt', label: 'Fecha Creación', sortable: true }
  ];

  // Transform data for display (e.g., boolean to text, date formatting)
  displayData = signal<any[]>([]);

  ngOnInit() {
     this.loadUsers();
  }

  private async loadUsers() {
    try {
      await this.usersService.loadAll();

       // Map the data for friendly display in the table
      const users = this.usersService.users().map(u => ({
        ...u,
        isActive: u.isActive ? 'Activo' : 'Inactivo',
        createdAt: new Date(u.createdAt).toLocaleDateString('es-ES')
      }));

      console.log('Loaded users:', users);

      this.displayData.set(users);
    } catch (e) {
      ToastService.error('Error', 'No se pudieron cargar los usuarios');
    }
  }

  openCreateModal(): void {
    this.editingUserId.set(null);
    this.showForm.set(true);
  }

  openEditModal(id: number): void {
    this.editingUserId.set(id);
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
    const originalUser = this.usersService.users().find(u => u.userName === row.userName);
    if (originalUser) {
      this.openEditModal(originalUser.id);
    }
  }

  async onDeactivate(id: number): Promise<void> {
    try {
      await this.usersService.deactivate(id);
      ToastService.warning('Usuario Desactivado', 'El usuario ha sido desactivado.');
      this.loadUsers();
    } catch (e) {
      ToastService.error('Error', 'No se pudo desactivar el usuario.');
    }
  }

  async onDelete(id: number): Promise<void> {
    try {
      await this.usersService.remove(id);
      ToastService.success('Eliminado', 'El usuario ha sido eliminado permanentemente.');
      this.loadUsers();
    } catch (e) {
      ToastService.error('Error', 'No se pudo eliminar el usuario.');
    }
  }

  onFormClosed(success: boolean): void {
    this.showForm.set(false);
    if (success) {
      this.loadUsers();
    }
  }
}