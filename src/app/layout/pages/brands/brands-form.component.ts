import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BrandsService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';

@Component({
  selector: 'app-brands-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './brands-form.component.html'
})
export class BrandsFormComponent {
  readonly brandId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private brandsService = inject(BrandsService);

  isEdit = computed(() => this.brandId() !== null);
  isSaving = signal(false);
  isLoadingBrand = signal(false);

  form = this.fb.group({
    brandName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.brandId();
      if (id !== null) {
        this.loadBrand(id);
      } else {
        this.form.reset({ brandName: '', isActive: true });
      }
    });
  }

  private async loadBrand(id: number): Promise<void> {
    this.isLoadingBrand.set(true);
    try {
      const brand = await new Promise<any>((resolve, reject) => {
        this.brandsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({ brandName: brand.brandName, isActive: brand.isActive });
    } finally {
      this.isLoadingBrand.set(false);
    }
  }

  async onSubmit(): Promise<void> {

    alert('sdfdfd')
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSaving.set(true);
    try {
      const value = this.form.getRawValue();
      const id = this.brandId();
      if (id !== null) {
        await this.brandsService.update(id, value);
      } else {
        await this.brandsService.create(value);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.brandId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.brandId();
    if (id !== null) this.delete.emit(id);
  }
}