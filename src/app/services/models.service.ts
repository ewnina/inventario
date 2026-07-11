import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CreateModelDto, Model, PaginatedResult, PaginationParams, UpdateModelDto } from '@models';
import { API_CONFIG } from '../config/api.config';

export interface ModelPaginationParams extends PaginationParams {
  brandId?: number;
}

@Injectable({ providedIn: 'root' })
export class ModelsService {
  private http = inject(HttpClient);

  models = signal<Model[]>([]);
  meta = signal<PaginatedResult<Model>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async loadPaginated(params: ModelPaginationParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.brandId) httpParams = httpParams.set('brandId', params.brandId);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<Model>>(API_CONFIG.models.getAll, { params: httpParams })
      );
      this.models.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los modelos');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async loadAllFlat(): Promise<Model[]> {
    return firstValueFrom(this.http.get<Model[]>(API_CONFIG.models.getAllFlat));
  }
      
  getById(id: number) {
    return this.http.get<Model>(API_CONFIG.models.getById(id));
  }

  async create(dto: CreateModelDto): Promise<Model> {
    return firstValueFrom(this.http.post<Model>(API_CONFIG.models.create, dto));
  }

  async update(id: number, dto: UpdateModelDto): Promise<Model> {
    return firstValueFrom(this.http.patch<Model>(API_CONFIG.models.update(id), dto));
  }

  async deactivate(id: number): Promise<Model> {
    return firstValueFrom(this.http.patch<Model>(API_CONFIG.models.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.models.delete(id)));
  }
}