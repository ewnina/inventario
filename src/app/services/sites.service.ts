import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CreateSiteDto, PaginatedResult, PaginationParams, Site, UpdateSiteDto } from '@models';
import { API_CONFIG } from '../config/api.config';


@Injectable({ providedIn: 'root' })
export class SitesService {
  private http = inject(HttpClient);

  sites = signal<Site[]>([]);
  meta = signal<PaginatedResult<Site>['meta'] | null>(null);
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
        this.http.get<PaginatedResult<Site>>(API_CONFIG.sites.getAll, { params: httpParams })
      );
      this.sites.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los sitios');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async loadAllFlat(): Promise<Site[]> {
    return firstValueFrom(this.http.get<Site[]>(API_CONFIG.sites.getAllFlat));
  }

  getById(id: number) {
    return this.http.get<Site>(API_CONFIG.sites.getById(id));
  }

  async create(dto: CreateSiteDto): Promise<Site> {
    return firstValueFrom(this.http.post<Site>(API_CONFIG.sites.create, dto));
  }

  async update(id: number, dto: UpdateSiteDto): Promise<Site> {
    return firstValueFrom(this.http.patch<Site>(API_CONFIG.sites.update(id), dto));
  }

  async deactivate(id: number): Promise<Site> {
    return firstValueFrom(this.http.patch<Site>(API_CONFIG.sites.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.sites.delete(id)));
  }
}