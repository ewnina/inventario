import { Component, Input, Output, EventEmitter, inject, OnInit, signal, input, computed } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';


import { ToastService } from '../../../ui/toast/toast.service';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { UsersService } from '@services/users.service';
import { CreateUserDto, UpdateUserDto, User } from '../../../models/user.model';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';



@Component({
  selector: 'app-users-form',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonActionComponent, CardComponent, CardFooterDirective],
  templateUrl: './users-form.component.html'
})
export class UsersFormComponent implements OnInit {
  readonly  userId = input<number | null>(null);
  @Output() closed = new EventEmitter<boolean>(); // Emits true if data changed
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private usersService = inject(UsersService);

  isEdit = computed(() => this.userId() !== null);
  isSaving = signal(false);
  isLoadingUser = signal(false);

  form = this.fb.group({
    windowsUsername: ['', [Validators.required, Validators.minLength(3)]],
    displayName: ['', [Validators.required, Validators.minLength(3)]],
    email: [''],
    isActive: [true]
  });

 async ngOnInit() {
    if (this.isEdit()) {
      this.isLoadingUser.set(true);
      try {
        const user = await this.usersService.loadById(this.userId()!);
        this.form.patchValue({
          windowsUsername: user.windowsUsername,
          displayName: user.displayName,
          email: user.email || '',
          isActive: user.isActive
        });
        // In Windows Auth environments, username is usually read-only on edit
        this.form.controls.windowsUsername.disable();
      } catch (err) {
        ToastService.error('Error', 'No se pudo cargar el usuario');
        this.closed.emit(false);
      } finally {
        this.isLoadingUser.set(false);
      }
    }

  }

  // TIER 2: MAPPING LAYER
  private mapToDto(formValue: any): CreateUserDto | UpdateUserDto {
    return {
      windowsUsername: formValue.windowsUsername.trim(),
      displayName: formValue.displayName.trim(),
      email: formValue.email.trim() || undefined, // Convert empty string to undefined
      isActive: formValue.isActive
    };
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const dto = this.mapToDto(this.form.getRawValue());

    try {
      if (this.userId()) {
        await this.usersService.update(this.userId()!, dto as UpdateUserDto);
        ToastService.success('Actualizado', 'El usuario ha sido actualizado.');
      } else {
        await this.usersService.create(dto as CreateUserDto);
        ToastService.success('Creado', 'El nuevo usuario ha sido registrado.');
      }
      this.closed.emit(true);
    } catch (err) {
      ToastService.error('Error', 'Ocurrió un error al guardar los datos.');
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    if (this.userId) {
      this.deactivate.emit(this.userId()!);
      this.closed.emit(true);
    }
  }

  handleDelete(): void {
    if (this.userId) {
      this.delete.emit(this.userId()!);
      this.closed.emit(true);
    }
  }
}