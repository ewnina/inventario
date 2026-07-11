import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Department, CreateDepartmentDto, UpdateDepartmentDto } from '@models';
import { API_CONFIG } from '../config/api.config';
import { PaginatedResult } from '@models';

@Injectable({ providedIn: 'root' })
export class DepartmentsService {
  private http = inject(HttpClient);

  departments = signal<Department[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  meta = signal<PaginatedResult<Department>['meta'] | null>(null);

  async loadAll(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Department[]>(API_CONFIG.departments.getAll));
      this.departments.set(data);
    } catch (err) {
      this.error.set('No se pudieron cargar los departamentos');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  getById(id: number) {
    return this.http.get<Department>(API_CONFIG.departments.getById(id));
  }

   

  getAllFlat() {
    return firstValueFrom(this.http.get<Department[]>(API_CONFIG.departments.getAllFlat));
  }

  async create(dto: CreateDepartmentDto): Promise<Department> {
    const department = await firstValueFrom(this.http.post<Department>(API_CONFIG.departments.create, dto));
    this.departments.update(list => [department, ...list]);
    return department;
  }

  async update(id: number, dto: UpdateDepartmentDto): Promise<Department> {
    const updated = await firstValueFrom(this.http.put<Department>(API_CONFIG.departments.update(id), dto));
    this.departments.update(list => list.map(d => (d.id === id ? updated : d)));
    return updated;
  }

  async deactivate(id: number): Promise<Department> {
    const updated = await firstValueFrom(this.http.patch<Department>(API_CONFIG.departments.deactivate(id), {}));
    this.departments.update(list => list.map(d => (d.id === id ? updated : d)));
    return updated;
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.departments.delete(id)));
    this.departments.update(list => list.filter(d => d.id !== id));
  }
}