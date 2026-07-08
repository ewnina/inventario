import { Component, EventEmitter, Output, effect, inject, input, signal, computed, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssetTypeAttributesService } from '@services/asset-type-attributes.service';
import { AssetTypesService } from '@services/asset-types.service';
import { AssetType, AssetTypeAttribute } from '@models';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { AssetTypeAttributesListComponent } from './asset-type-attributes-list.component';

@Component({
  selector: 'app-asset-type-attributes-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent, AssetTypeAttributesListComponent],
  templateUrl: './asset-type-attributes-form.component.html'
})
export class AssetTypeAttributesFormComponent implements OnInit {
  readonly attributeId = input<number | null>(null);
  readonly defaultAssetTypeId = input<number | null>(null); // útil si abres el form ya filtrado por tipo

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();
  assetTypeId = signal<number | null>(null);

  attributes = signal<AssetTypeAttribute[]>([]);

  private fb = inject(NonNullableFormBuilder);
  private attributesService = inject(AssetTypeAttributesService);
  private assetTypesService = inject(AssetTypesService);

  isEdit = computed(() => this.attributeId() !== null);
  isSaving = signal(false);
  isLoadingAttribute = signal(false);
  assetTypes = signal<AssetType[]>([]);

  dataTypeOptions = [
    { value: 'text', label: 'Texto' },
    { value: 'number', label: 'Número' },
    { value: 'date', label: 'Fecha' },
    { value: 'boolean', label: 'Sí/No' },
  ];

  form = this.fb.group({
   assetTypeId: [null as number | null, [Validators.required]],
    attributeName: ['', [Validators.required, Validators.minLength(2)]],
    dataType: ['text', [Validators.required]],
    isRequired: [false],
    isUnique: [false],
    displayOrder: [1, [Validators.min(1)]],
    isActive: [true]
  });



  constructor() {

     this.form.controls.assetTypeId.valueChanges.subscribe(value => {
    this.assetTypeId.set(value && value > 0 ? value : null);
  });
    effect(() => {
      const id = this.attributeId();
      if (id !== null) {
        this.loadAttribute(id);
      } else {
        this.form.reset({
          assetTypeId: this.defaultAssetTypeId() ?? 0,
          attributeName: '',
          dataType: 'text',
          isRequired: false,
          isUnique: false,
          displayOrder: 1,
          isActive: true
        });
      }
    });
  }

  async ngOnInit(): Promise<void> {
    this.assetTypes.set(await this.assetTypesService.loadAllFlat());
  }

  private async loadAttribute(id: number): Promise<void> {
    this.isLoadingAttribute.set(true);
    try {
      const attribute = await new Promise<any>((resolve, reject) => {
        this.attributesService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        assetTypeId: attribute.assetTypeId,
        attributeName: attribute.attributeName,
        dataType: attribute.dataType,
        isRequired: attribute.isRequired,
        isUnique: attribute.isUnique,
        displayOrder: attribute.displayOrder,
        isActive: attribute.isActive
      });
    } finally {
      this.isLoadingAttribute.set(false);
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
      const id = this.attributeId();
      if (id !== null) {
        await this.attributesService.update(id, value as any);
      } else {
        await this.attributesService.create(value as any);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }





  editAttribute(id: number): void {
  // abrir formulario de edición
  }

  deleteAttribute(id: number): void {
    // confirmar y eliminar
  }

  handleDeactivate(): void {
    const id = this.attributeId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete2(attributeId: number): void {
    const id = this.attributeId();
    if (id !== null) this.delete.emit(id);
  }

  
  handleDelete(): void {
    const id = this.attributeId();
    if (id !== null) this.delete.emit(id);
  }


 

  handleEdit(attributeId: number): void {
    alert(`Editar atributo con ID: ${attributeId}`);
  }
}