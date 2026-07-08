import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AssetTypeAttribute, CreateAssetTypeAttributeDto, PaginatedResult, PaginationParams, UpdateAssetTypeAttributeDto } from '@models';
import { API_CONFIG } from '../config/api.config';

export interface AttributePaginationParams extends PaginationParams {
  assetTypeId?: number;
}

@Injectable({ providedIn: 'root' })
export class AssetTypeAttributesService {
  private http = inject(HttpClient);

  attributes = signal<AssetTypeAttribute[]>([]);
  meta = signal<PaginatedResult<AssetTypeAttribute>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  loading$ = this.loading.asReadonly();

  async loadPaginated(params: AttributePaginationParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.assetTypeId) httpParams = httpParams.set('assetTypeId', params.assetTypeId);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<AssetTypeAttribute>>(API_CONFIG.assetTypeAttributes.getAll, { params: httpParams })
      );
      this.attributes.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los atributos');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  // Para armar el formulario dinámico de un Asset
 async loadByAssetType(assetTypeId: number): Promise<AssetTypeAttribute[]> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.http.get<AssetTypeAttribute[]>(
          API_CONFIG.assetTypeAttributes.byAssetType(assetTypeId)
        )
      );
      return data;
    } catch (err) {
      this.error.set('No se pudieron cargar los atributos.');
      throw err; // re-lanzalo para que el componente decida qué hacer (toast, etc.)
    } finally {
      this.loading.set(false);
    }
  }

  getById(id: number) {
    return this.http.get<AssetTypeAttribute>(API_CONFIG.assetTypeAttributes.getById(id));
  }

  async create(dto: CreateAssetTypeAttributeDto): Promise<AssetTypeAttribute> {
    return firstValueFrom(this.http.post<AssetTypeAttribute>(API_CONFIG.assetTypeAttributes.create, dto));
  }

  async update(id: number, dto: UpdateAssetTypeAttributeDto): Promise<AssetTypeAttribute> {
    return firstValueFrom(this.http.patch<AssetTypeAttribute>(API_CONFIG.assetTypeAttributes.update(id), dto));
  }

  async deactivate(id: number): Promise<AssetTypeAttribute> {
    return firstValueFrom(this.http.patch<AssetTypeAttribute>(API_CONFIG.assetTypeAttributes.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.assetTypeAttributes.delete(id)));
  }
}