import { Component, Output, EventEmitter, inject, OnInit, signal, input, computed } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ToastService } from '../../../ui/toast/toast.service';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { RolesService } from '@services/roles.service';
import { CreateRoleDto, UpdateRoleDto } from '@models';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';

@Component({
  selector: 'app-roles-form',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonActionComponent, CardComponent, CardFooterDirective],
  templateUrl: './roles-form.component.html'
})
export class RolesFormComponent implements OnInit {
  readonly roleId = input<number | null>(null);
  @Output() closed = new EventEmitter<boolean>();

  private fb = inject(NonNullableFormBuilder);
  private rolesService = inject(RolesService);

  isEdit = computed(() => this.roleId() !== null);
  isSaving = signal(false);
  isLoadingRole = signal(false);

  form = this.fb.group({
    roleName: ['', [Validators.required, Validators.maxLength(50)]],
    description: ['', Validators.maxLength(150)],
    isActive: [true]
  });

  async ngOnInit() {
    if (this.isEdit()) {
      this.isLoadingRole.set(true);
      try {
        const role = await this.rolesService.loadById(this.roleId()!);
        this.form.patchValue({
          roleName: role.roleName,
          description: role.description || '',
          isActive: role.isActive
        });
      } catch {
        ToastService.error('Error', 'No se pudo cargar el rol');
        this.closed.emit(false);
      } finally {
        this.isLoadingRole.set(false);
      }
    }
  }

  private mapToDto(formValue: any): CreateRoleDto | UpdateRoleDto {
    return {
      roleName: formValue.roleName.trim(),
      description: formValue.description.trim() || undefined,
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
      if (this.roleId()) {
        await this.rolesService.update(this.roleId()!, dto as UpdateRoleDto);
        ToastService.success('Actualizado', 'El rol ha sido actualizado.');
      } else {
        await this.rolesService.create(dto as CreateRoleDto);
        ToastService.success('Creado', 'El nuevo rol ha sido registrado.');
      }
      this.closed.emit(true);
    } catch {
      ToastService.error('Error', 'Ocurrió un error al guardar los datos.');
    } finally {
      this.isSaving.set(false);
    }
  }
}
