import { Component, EventEmitter, Output, effect, inject, input, signal, computed, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Brand } from '@models';
import { BrandsService, ModelsService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';


@Component({
  selector: 'app-models-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './models-form.component.html'
})
export class ModelsFormComponent implements OnInit {
  readonly modelId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private modelsService = inject(ModelsService);
  private brandsService = inject(BrandsService);

  isEdit = computed(() => this.modelId() !== null);
  isSaving = signal(false);
  isLoadingModel = signal(false);
  brands = signal<Brand[]>([]);

  form = this.fb.group({
    brandId: [0, [Validators.required, Validators.min(1)]],
    modelName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.modelId();
      if (id !== null) {
        this.loadModel(id);
      } else {
        this.form.reset({ brandId: 0, modelName: '', isActive: true });
      }
    });
  }

  async ngOnInit(): Promise<void> {
    this.brands.set(await this.brandsService.loadAllFlat());
  }

  private async loadModel(id: number): Promise<void> {
    this.isLoadingModel.set(true);
    try {
      const model = await new Promise<any>((resolve, reject) => {
        this.modelsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        brandId: model.brandId,
        modelName: model.modelName,
        isActive: model.isActive
      });
    } finally {
      this.isLoadingModel.set(false);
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

      const payload = {  ...value,  brandId: Number(value.brandId)};
      const id = this.modelId();
      if (id !== null) {
        await this.modelsService.update(id, payload);
      } else {
        await this.modelsService.create(payload);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.modelId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.modelId();
    if (id !== null) this.delete.emit(id);
  }
}