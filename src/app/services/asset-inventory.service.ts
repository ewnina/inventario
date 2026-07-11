import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PaginatedResult, PaginationParams } from '../models/pagination.model';
import { AdjustQuantityDto, AssetInventory, CreateAssetInventoryDto, Model, UpdateAssetInventoryDto } from '@models';
import { API_CONFIG } from '../config/api.config';


export interface InventoryPaginationParams extends PaginationParams {
  modelId?: number;
  locationId?: number;
}

@Injectable({ providedIn: 'root' })
export class AssetInventoryService {
  private http = inject(HttpClient);

  inventory = signal<AssetInventory[]>([]);
  meta = signal<PaginatedResult<AssetInventory>['meta'] | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async loadPaginated(params: InventoryPaginationParams): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page);
    if (params.limit) httpParams = httpParams.set('limit', params.limit);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    if (params.modelId) httpParams = httpParams.set('modelId', params.modelId);
    if (params.locationId) httpParams = httpParams.set('locationId', params.locationId);

    try {
      const result = await firstValueFrom(
        this.http.get<PaginatedResult<AssetInventory>>(API_CONFIG.assetInventory.getAll, { params: httpParams })
      );
      this.inventory.set(result.data);
      this.meta.set(result.meta);
    } catch (err) {
      this.error.set('No se pudo cargar el inventario');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  getById(id: number) {
    return this.http.get<AssetInventory>(API_CONFIG.assetInventory.getById(id));
  }

  async create(dto: CreateAssetInventoryDto): Promise<AssetInventory> {
    return firstValueFrom(this.http.post<AssetInventory>(API_CONFIG.assetInventory.create, dto));
  }

  async update(id: number, dto: UpdateAssetInventoryDto): Promise<AssetInventory> {
    return firstValueFrom(this.http.patch<AssetInventory>(API_CONFIG.assetInventory.update(id), dto));
  }

  async adjustQuantity(id: number, delta: number): Promise<AssetInventory> {
    const dto: AdjustQuantityDto = { delta };
    return firstValueFrom(this.http.patch<AssetInventory>(API_CONFIG.assetInventory.adjust(id), dto));
  }

  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.assetInventory.delete(id)));
  }

  async loadAllFlat(): Promise<Model[]> {
  return firstValueFrom(this.http.get<Model[]>(API_CONFIG.models.getAllFlat));
}

  async deactivate(id: number): Promise<AssetInventory> {
    return firstValueFrom(this.http.patch<AssetInventory>(API_CONFIG.assetInventory.deactivate(id), {}));
  }




}