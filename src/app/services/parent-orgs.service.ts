import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {  CreateParentOrgDto, PaginatedResult, PaginationParams, ParentOrg, UpdateParentOrgDto } from '@models';
import { API_CONFIG } from '../config/api.config';


@Injectable({ providedIn: 'root' })
export class ParentOrgsService {
  private http = inject(HttpClient);

  parentOrgs = signal<ParentOrg[]>([]);
  meta = signal<PaginatedResult<ParentOrg>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async loadPaginated(params: PaginationParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.search) httpParams = httpParams.set('search', params.search);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<ParentOrg>>(API_CONFIG.parentOrgs.getAll, { params: httpParams })
      );
      this.parentOrgs.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar las organizaciones parentales');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  // Sin paginar, para llenar selects (ej: en el form de Models)
  async loadAllFlat(): Promise<ParentOrg[]> {
    return firstValueFrom(this.http.get<ParentOrg[]>(API_CONFIG.parentOrgs.getAllFlat));
  }

  getById(id: number) {
    return this.http.get<ParentOrg>(API_CONFIG.parentOrgs.getById(id));
  }

  async create(dto: CreateParentOrgDto): Promise<ParentOrg> {
    return firstValueFrom(this.http.post<ParentOrg>(API_CONFIG.parentOrgs.create, dto));
  }

  async update(id: number, dto: UpdateParentOrgDto): Promise<ParentOrg> {
    return firstValueFrom(this.http.patch<ParentOrg>(API_CONFIG.parentOrgs.update(id), dto));
  }

  async deactivate(id: number): Promise<ParentOrg> {
    return firstValueFrom(this.http.patch<ParentOrg>(API_CONFIG.parentOrgs.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.parentOrgs.delete(id)));
  }
}