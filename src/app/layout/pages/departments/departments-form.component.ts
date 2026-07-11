import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DepartmentsService } from '@services/departments.service';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { Department, ParentOrg } from '@models';
import { ParentOrgsService } from '@services/parent-orgs.service';

@Component({
  selector: 'app-departments-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './departments-form.component.html'
})
export class DepartmentsFormComponent {
  readonly departmentId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private departmentsService = inject(DepartmentsService);
  private parentOrgsService = inject(ParentOrgsService);

  isEdit = computed(() => this.departmentId() !== null);
  isSaving = signal(false);
  isLoadingDepartment = signal(false);

  parentOrgs = signal<ParentOrg[]>([]);

  form = this.fb.group({
    departmentName: ['', [Validators.required, Validators.minLength(3)]],
    parentId: [0, Validators.required],
    manager: [''],
    isActive: [true]
  });

  constructor() {
    this.loadParentOrgs();

    effect(() => {
      const id = this.departmentId();
      if (id !== null) {
        this.loadDepartment(id);
      } else {
        this.form.reset({ departmentName: '', parentId: 0, manager: '', isActive: true });
      }
    });
  }

  private async loadParentOrgs() {
    try {
      this.parentOrgs.set(await this.parentOrgsService.loadAllFlat());
    } catch {
      // Filters failed to load, form still works
    }
  }

  private async loadDepartment(id: number): Promise<void> {
    this.isLoadingDepartment.set(true);
    try {
      const department = await new Promise<Department>((resolve, reject) => {
        this.departmentsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        departmentName: department.departmentName,
        parentId: Number(department.parentId),
        manager: department.manager ?? '',
        isActive: department.isActive
      });
    } finally {
      this.isLoadingDepartment.set(false);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    try {
      const value = this.form.getRawValue();
      const dto = {
        departmentName: value.departmentName,
        parentId: value.parentId,
        manager: value.manager || undefined,
        isActive: value.isActive
      };

      const id = this.departmentId();
      if (id !== null) {
        await this.departmentsService.update(id, dto);
      } else {
        await this.departmentsService.create(dto);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.departmentId();
    if (id !== null) {
      this.deactivate.emit(id);
    }
  }

  handleDelete(): void {
    const id = this.departmentId();
    if (id !== null) {
      this.delete.emit(id);
    }
  }
}