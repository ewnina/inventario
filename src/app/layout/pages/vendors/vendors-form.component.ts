import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { VendorsService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';


@Component({
  selector: 'app-vendors-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './vendors-form.component.html'
})
export class VendorsFormComponent {
  readonly vendorId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private vendorsService = inject(VendorsService);

  isEdit = computed(() => this.vendorId() !== null);
  isSaving = signal(false);
  isLoadingVendor = signal(false);

  form = this.fb.group({
    vendorName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.email]],
    phoneNumber: ['', [Validators.maxLength(12)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.vendorId();
      if (id !== null) {
        this.loadVendor(id);
      } else {
        this.form.reset({ vendorName: '', email: '', phoneNumber: '', isActive: true });
      }
    });
  }

  private async loadVendor(id: number): Promise<void> {
    this.isLoadingVendor.set(true);
    try {
      const vendor = await new Promise<any>((resolve, reject) => {
        this.vendorsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        vendorName: vendor.vendorName,
        email: vendor.email ?? '',
        phoneNumber: vendor.phoneNumber ?? '',
        isActive: vendor.isActive
      });
    } finally {
      this.isLoadingVendor.set(false);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.isSaving()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    try {
      const value = this.form.getRawValue();
      const dto = {
        vendorName: value.vendorName,
        email: value.email || undefined,
        phoneNumber: value.phoneNumber || undefined,
        isActive: value.isActive
      };

      const id = this.vendorId();
      if (id !== null) {
        await this.vendorsService.update(id, dto);
      } else {
        await this.vendorsService.create(dto);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.vendorId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.vendorId();
    if (id !== null) this.delete.emit(id);
  }
}