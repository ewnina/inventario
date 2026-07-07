import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { CreateUserDto, UpdateUserDto, User } from '../models/user.model';



@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);

  users = signal<User[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  currentUser = signal<User | null>(null);

  // GET /users
  async loadAll(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<User[]>(API_CONFIG.users.getAll));
      this.users.set(data);
    } catch (err) {
      this.error.set('No se pudieron cargar los usuarios');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  // GET /users/:id
  getById(id: number) {
    return this.http.get<User>(API_CONFIG.users.getById(id));
  }

  async loadById(id: number): Promise<User> {
  const user = await firstValueFrom(
    this.http.get<User>(
      API_CONFIG.users.getById(id)
    )
  );

  this.currentUser.set(user);

  return user;
}

  // POST /users
  async create(dto: CreateUserDto): Promise<User> {
    const user = await firstValueFrom(this.http.post<User>(API_CONFIG.users.create, dto));
    this.users.update(list => [user, ...list]);
    return user;
  }

  // PATCH /users/:id
  async update(id: number, dto: UpdateUserDto): Promise<User> {
    const updated = await firstValueFrom(this.http.patch<User>(API_CONFIG.users.update(id), dto));
    this.users.update(list => list.map(u => (u.id === id ? updated : u)));
    return updated;
  }

  // PATCH /users/:id/deactivate
  async deactivate(id: number): Promise<User> {
    const updated = await firstValueFrom(this.http.patch<User>(API_CONFIG.users.deactivate(id), {}));
    this.users.update(list => list.map(u => (u.id === id ? updated : u)));
    return updated;
  }

  // DELETE /users/:id
  async remove(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(API_CONFIG.users.delete(id)));
    this.users.update(list => list.filter(u => u.id !== id));
  }
}