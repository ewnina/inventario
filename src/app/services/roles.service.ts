import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { CreateRoleDto, UpdateRoleDto, Role } from '@models';

@Injectable({ providedIn: 'root' })
export class RolesService {
  private http = inject(HttpClient);

  roles = signal<Role[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  currentRole = signal<Role | null>(null);

  async loadAll(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Role[]>(API_CONFIG.roles.getAll));
      this.roles.set(data);
    } catch (err) {
      this.error.set('No se pudieron cargar los roles');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  getById(id: number) {
    return this.http.get<Role>(API_CONFIG.roles.getById(id));
  }

  async loadById(id: number): Promise<Role> {
    const role = await firstValueFrom(this.http.get<Role>(API_CONFIG.roles.getById(id)));
    this.currentRole.set(role);
    return role;
  }

  async create(dto: CreateRoleDto): Promise<Role> {
    const role = await firstValueFrom(this.http.post<Role>(API_CONFIG.roles.create, dto));
    this.roles.update(list => [role, ...list]);
    return role;
  }

  async update(id: number, dto: UpdateRoleDto): Promise<Role> {
    const updated = await firstValueFrom(this.http.patch<Role>(API_CONFIG.roles.update(id), dto));
    this.roles.update(list => list.map(r => (r.id === id ? updated : r)));
    return updated;
  }

  async deactivate(id: number): Promise<Role> {
    const updated = await firstValueFrom(this.http.patch<Role>(API_CONFIG.roles.deactivate(id), {}));
    this.roles.update(list => list.map(r => (r.id === id ? updated : r)));
    return updated;
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.roles.delete(id)));
    this.roles.update(list => list.filter(r => r.id !== id));
  }
}
