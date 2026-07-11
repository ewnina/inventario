import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Employee, CreateEmployeeDto, UpdateEmployeeDto, EmployeeQueryParams, PaginatedResult } from '@models';
import { API_CONFIG } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class EmployeesService {
  private http = inject(HttpClient);

  employees = signal<Employee[]>([]);
  meta = signal<PaginatedResult<Employee>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async loadPaginated(params: EmployeeQueryParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.departmentId) httpParams = httpParams.set('departmentId', params.departmentId);
    if (params.siteId) httpParams = httpParams.set('siteId', params.siteId);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<Employee>>(API_CONFIG.employees.getAll, { params: httpParams })
      );
      this.employees.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los empleados');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async loadAllFlat(): Promise<Employee[]> {
    return firstValueFrom(this.http.get<Employee[]>(API_CONFIG.employees.getAllFlat));
  }

  getById(personNumber: number) {
    return this.http.get<Employee>(API_CONFIG.employees.getById(personNumber));
  }

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    return firstValueFrom(this.http.post<Employee>(API_CONFIG.employees.create, dto));
  }

  async update(personNumber: number, dto: UpdateEmployeeDto): Promise<Employee> {
    return firstValueFrom(this.http.patch<Employee>(API_CONFIG.employees.update(personNumber), dto));
  }

  async deactivate(personNumber: number): Promise<Employee> {
    return firstValueFrom(this.http.patch<Employee>(API_CONFIG.employees.deactivate(personNumber), {}));
  }

  async remove(personNumber: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.employees.delete(personNumber)));
  }
}
