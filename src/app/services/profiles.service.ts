import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { CreateProfileDto, UpdateProfileDto, Profile } from '@models';

@Injectable({ providedIn: 'root' })
export class ProfilesService {
  private http = inject(HttpClient);

  profiles = signal<Profile[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  currentProfile = signal<Profile | null>(null);

  async loadAll(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Profile[]>(API_CONFIG.profiles.getAll));
      this.profiles.set(data);
    } catch (err) {
      this.error.set('No se pudieron cargar los perfiles');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  getById(userId: number) {
    return this.http.get<Profile>(API_CONFIG.profiles.getById(userId));
  }

  async loadById(userId: number): Promise<Profile> {
    const profile = await firstValueFrom(this.http.get<Profile>(API_CONFIG.profiles.getById(userId)));
    this.currentProfile.set(profile);
    return profile;
  }

  async create(dto: CreateProfileDto): Promise<Profile> {
    const profile = await firstValueFrom(this.http.post<Profile>(API_CONFIG.profiles.create, dto));
    this.profiles.update(list => [...list, profile]);
    return profile;
  }

  async update(userId: number, dto: UpdateProfileDto): Promise<Profile> {
    const updated = await firstValueFrom(this.http.patch<Profile>(API_CONFIG.profiles.update(userId), dto));
    this.profiles.update(list => list.map(p => (p.userId === userId ? updated : p)));
    return updated;
  }

  async remove(userId: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.profiles.delete(userId)));
    this.profiles.update(list => list.filter(p => p.userId !== userId));
  }
}
