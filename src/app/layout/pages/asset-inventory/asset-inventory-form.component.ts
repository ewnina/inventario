import { Component, EventEmitter, Output, effect, inject, input, signal, computed, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Model, Location } from '@models';
import { AssetInventoryService, LocationsService, ModelsService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';



@Component({
  selector: 'app-asset-inventory-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './asset-inventory-form.component.html'
})
export class AssetInventoryFormComponent implements OnInit {
  readonly inventoryId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private inventoryService = inject(AssetInventoryService);
  private modelsService = inject(ModelsService);
  private locationsService = inject(LocationsService);

  isEdit = computed(() => this.inventoryId() !== null);
  isSaving = signal(false);
  isLoadingItem = signal(false);
  models = signal<Model[]>([]);
  locations = signal<Location[]>([]);

  form = this.fb.group({
    modelId: [0, [Validators.required, Validators.min(1)]],
    locationId: [0, [Validators.required, Validators.min(1)]],
    quantity: [0, [Validators.required, Validators.min(0)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.inventoryId();
      if (id !== null) {
        this.loadItem(id);
      } else {
        this.form.reset({ modelId: 0, locationId: 0, quantity: 0, isActive: true });
      }
    });
  }

  async ngOnInit(): Promise<void> {
    const [models, locations] = await Promise.all([
      this.modelsService.loadAllFlat(),
      this.locationsService.loadAllFlat(),
    ]);
    this.models.set(models);
    this.locations.set(locations);
  }

  private async loadItem(id: number): Promise<void> {
    this.isLoadingItem.set(true);
    try {
      const item = await new Promise<any>((resolve, reject) => {
        this.inventoryService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        modelId: item.modelId,
        locationId: item.locationId,
        quantity: item.quantity,
        isActive: item.isActive
      });
    } finally {
      this.isLoadingItem.set(false);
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
      const id = this.inventoryId();
      if (id !== null) {
        await this.inventoryService.update(id, value);
      } else {
        const { isActive, ...createDto } = value;
        await this.inventoryService.create(createDto);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.inventoryId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.inventoryId();
    if (id !== null) this.delete.emit(id);
  }
}