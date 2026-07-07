import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssetTypesService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';

@Component({
  selector: 'app-asset-types-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './asset-types-form.component.html'
})
export class AssetTypesFormComponent {
  readonly assetTypeId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private assetTypesService = inject(AssetTypesService);

  isEdit = computed(() => this.assetTypeId() !== null);
  isSaving = signal(false);
  isLoadingAssetType = signal(false);

  form = this.fb.group({
    typeName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.assetTypeId();
      if (id !== null) {
        this.loadAssetType(id);
      } else {
        this.form.reset({ typeName: '', isActive: true });
      }
    });
  }

  private async loadAssetType(id: number): Promise<void> {
    this.isLoadingAssetType.set(true);
    try {
      const assetType = await new Promise<any>((resolve, reject) => {
        this.assetTypesService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({ typeName: assetType.typeName, isActive: assetType.isActive });
    } finally {
      this.isLoadingAssetType.set(false);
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
      const id = this.assetTypeId();
      if (id !== null) {
        await this.assetTypesService.update(id, value);
      } else {
        await this.assetTypesService.create(value);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.assetTypeId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.assetTypeId();
    if (id !== null) this.delete.emit(id);
  }
}