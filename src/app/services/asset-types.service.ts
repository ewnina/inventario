import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AssetType, CreateAssetTypeDto, PaginatedResult, PaginationParams, UpdateAssetTypeDto } from '@models';
import { API_CONFIG } from '../config/api.config';


@Injectable({ providedIn: 'root' })
export class AssetTypesService {
  private http = inject(HttpClient);

  assetTypes = signal<AssetType[]>([]);
  meta = signal<PaginatedResult<AssetType>['meta'] | null>(null);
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
        this.http.get<PaginatedResult<AssetType>>(API_CONFIG.assetTypes.getAll, { params: httpParams })
      );
      this.assetTypes.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudieron cargar los tipos de activo');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async loadAllFlat(): Promise<AssetType[]> {
    return firstValueFrom(this.http.get<AssetType[]>(API_CONFIG.assetTypes.getAllFlat));
  }

  getById(id: number) {
    return this.http.get<AssetType>(API_CONFIG.assetTypes.getById(id));
  }

  async create(dto: CreateAssetTypeDto): Promise<AssetType> {
    return firstValueFrom(this.http.post<AssetType>(API_CONFIG.assetTypes.create, dto));
  }

  async update(id: number, dto: UpdateAssetTypeDto): Promise<AssetType> {
    return firstValueFrom(this.http.patch<AssetType>(API_CONFIG.assetTypes.update(id), dto));
  }

  async deactivate(id: number): Promise<AssetType> {
    return firstValueFrom(this.http.patch<AssetType>(API_CONFIG.assetTypes.deactivate(id), {}));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.assetTypes.delete(id)));
  }
}