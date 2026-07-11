import { Component, inject, OnInit, signal } from '@angular/core';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { ProfilesService } from '@services/profiles.service';
import { Profile } from '@models';
import { ProfilesFormComponent } from './profiles-form.component';

@Component({
  selector: 'app-profiles-list',
  standalone: true,
  imports: [DataTableComponent, ButtonActionComponent, ProfilesFormComponent],
  templateUrl: './profiles-list.component.html'
})
export class ProfilesListComponent implements OnInit {
  private profilesService = inject(ProfilesService);

  showForm = signal(false);
  editingUserId = signal<number | null>(null);

  columns: TableColumn<Profile>[] = [
    { key: 'userId', label: 'User ID', sortable: true },
    { key: 'phone', label: 'Teléfono', sortable: true, filterable: true },
    { key: 'language', label: 'Idioma', sortable: true, filterable: true },
    { key: 'createdAt', label: 'Fecha Creación', sortable: true }
  ];

  displayData = signal<any[]>([]);

  ngOnInit() {
    this.loadProfiles();
  }

  private async loadProfiles() {
    try {
      await this.profilesService.loadAll();
      const profiles = this.profilesService.profiles().map(p => ({
        ...p,
        createdAt: new Date(p.createdAt).toLocaleDateString('es-ES')
      }));
      this.displayData.set(profiles);
    } catch {
      ToastService.error('Error', 'No se pudieron cargar los perfiles');
    }
  }

  openCreateModal(): void {
    this.editingUserId.set(null);
    this.showForm.set(true);
  }

  openEditModal(userId: number): void {
    this.editingUserId.set(userId);
    this.showForm.set(true);
  }

  onEditFromTable(row: any): void {
    if (row.userId) {
      this.openEditModal(row.userId);
    }
  }

  onFormClosed(success: boolean): void {
    this.showForm.set(false);
    if (success) {
      this.loadProfiles();
    }
  }
}
