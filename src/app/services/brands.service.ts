import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Brand, CreateBrandDto, PaginatedResult, PaginationParams, UpdateBrandDto } from '@models';
import { API_CONFIG } from '../config/api.config';


@Injectable({ providedIn: 'root' })
export class BrandsService {
  private http = inject(HttpClient);

  brands = signal<Brand[]>([]);
  meta = signal<PaginatedResult<Brand>['meta'] | null>(null);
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
        this.http.get<PaginatedResult<Brand>>(API_CONFIG.brands.getAll, { params: httpParams })
      );
      this.brands.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar las marcas');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  // Sin paginar, para llenar selects (ej: en el form de Models)
  async loadAllFlat(): Promise<Brand[]> {
    return firstValueFrom(this.http.get<Brand[]>(API_CONFIG.brands.getAllFlat));
  }

  getById(id: number) {
    return this.http.get<Brand>(API_CONFIG.brands.getById(id));
  }

  async create(dto: CreateBrandDto): Promise<Brand> {
    return firstValueFrom(this.http.post<Brand>(API_CONFIG.brands.create, dto));
  }

  async update(id: number, dto: UpdateBrandDto): Promise<Brand> {
    return firstValueFrom(this.http.patch<Brand>(API_CONFIG.brands.update(id), dto));
  }

  async deactivate(id: number): Promise<Brand> {
    return firstValueFrom(this.http.patch<Brand>(API_CONFIG.brands.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.brands.delete(id)));
  }
}