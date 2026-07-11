import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { Location, CreateLocationDto, UpdateLocationDto } from '@models';
import { PaginationParams, PaginatedResult } from '@models';
import { API_CONFIG } from '../config/api.config';

export interface LocationPaginationParams extends PaginationParams {
  siteId?: number;
}

@Injectable({ providedIn: 'root' })
export class LocationsService {
  private http = inject(HttpClient);

  locations = signal<Location[]>([]);
  meta = signal<PaginatedResult<Location>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async loadPaginated(params: LocationPaginationParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.siteId) httpParams = httpParams.set('siteId', params.siteId);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<Location>>(API_CONFIG.locations.getAll, { params: httpParams })
      );
      this.locations.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar las ubicaciones');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

    async loadAllFlat(): Promise<Location[]> {
      return firstValueFrom(this.http.get<Location[]>(API_CONFIG.locations.getAllFlat));
    }

  getById(id: number) {
    return this.http.get<Location>(API_CONFIG.locations.getById(id));
  }

  async create(dto: CreateLocationDto): Promise<Location> {
    return firstValueFrom(this.http.post<Location>(API_CONFIG.locations.create, dto));
  }

  async update(id: number, dto: UpdateLocationDto): Promise<Location> {
    return firstValueFrom(this.http.patch<Location>(API_CONFIG.locations.update(id), dto));
  }

  async deactivate(id: number): Promise<Location> {
    return firstValueFrom(this.http.patch<Location>(API_CONFIG.locations.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.locations.delete(id)));
  }
}