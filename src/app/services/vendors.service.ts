import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CreateVendorDto, PaginatedResult, PaginationParams, UpdateVendorDto, Vendor } from '@models';
import { API_CONFIG } from '../config/api.config';


@Injectable({ providedIn: 'root' })
export class VendorsService {
  private http = inject(HttpClient);

  vendors = signal<Vendor[]>([]);
  meta = signal<PaginatedResult<Vendor>['meta'] | null>(null);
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
        this.http.get<PaginatedResult<Vendor>>(API_CONFIG.vendors.getAll, { params: httpParams })
      );
      this.vendors.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los proveedores');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async loadAllFlat(): Promise<Vendor[]> {
    return firstValueFrom(this.http.get<Vendor[]>(API_CONFIG.vendors.getAllFlat));
  }

  getById(id: number) {
    return this.http.get<Vendor>(API_CONFIG.vendors.getById(id));
  }

  async create(dto: CreateVendorDto): Promise<Vendor> {
    return firstValueFrom(this.http.post<Vendor>(API_CONFIG.vendors.create, dto));
  }

  async update(id: number, dto: UpdateVendorDto): Promise<Vendor> {
    return firstValueFrom(this.http.patch<Vendor>(API_CONFIG.vendors.update(id), dto));
  }

  async deactivate(id: number): Promise<Vendor> {
    return firstValueFrom(this.http.patch<Vendor>(API_CONFIG.vendors.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.vendors.delete(id)));
  }
}