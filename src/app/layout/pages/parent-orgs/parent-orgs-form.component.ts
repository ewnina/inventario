import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ParentOrgsService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';

@Component({
  selector: 'app-parent-orgs-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './parent-orgs-form.component.html'
})
export class ParentOrgsFormComponent {
  readonly parentOrgId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private parentOrgsService = inject(ParentOrgsService);

  isEdit = computed(() => this.parentOrgId() !== null);
  isSaving = signal(false);
  isLoadingParentOrg = signal(false);

  form = this.fb.group({
    parentName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.parentOrgId();
      if (id !== null) {
        this.loadParentOrg(id);
      } else {
        this.form.reset({ parentName: '', isActive: true });
      }
    });
  }

  private async loadParentOrg(id: number): Promise<void> {
    this.isLoadingParentOrg.set(true);
    try {
      const parentOrg = await new Promise<any>((resolve, reject) => {
        this.parentOrgsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({ parentName: parentOrg.parentName, isActive: parentOrg.isActive });
    } finally {
      this.isLoadingParentOrg.set(false);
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
      const id = this.parentOrgId();
      if (id !== null) {
        await this.parentOrgsService.update(id, value);
      } else {
        await this.parentOrgsService.create(value);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.parentOrgId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.parentOrgId();
    if (id !== null) this.delete.emit(id);
  }
}