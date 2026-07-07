import { Component, EventEmitter, Output, effect, inject, input, signal, computed, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Location, Site } from '@models';
import {  LocationsService, SitesService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';


@Component({
  selector: 'app-locations-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
  templateUrl: './locations-form.component.html'
})
export class LocationsFormComponent implements OnInit {
  readonly locationlId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private locationsService = inject(LocationsService);
  private sitesService = inject(SitesService);

  isEdit = computed(() => this.locationlId() !== null);
  isSaving = signal(false);
  isLoadingModel = signal(false);
  sities = signal<Site[]>([]);

  form = this.fb.group({
    siteId: [0, [Validators.required, Validators.min(1)]],
    locationName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.locationlId();
      if (id !== null) {
        this.loadModel(id);
      } else {
        this.form.reset({ siteId: 0, locationName: '', isActive: true });
      }
    });
  }

  async ngOnInit(): Promise<void> {
    this.sities.set(await this.sitesService.loadAllFlat());
  }

  private async loadModel(id: number): Promise<void> {
    this.isLoadingModel.set(true);
    try {
      const model = await new Promise<Location>((resolve, reject) => {
        this.locationsService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        siteId: model.siteId,
        locationName: model.locationName,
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

      const payload = {  ...value,  siteId: Number(value.siteId)};
      const id = this.locationlId();
      if (id !== null) {
        await this.locationsService.update(id, payload);
      } else {
        await this.locationsService.create(payload);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.locationlId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.locationlId();
    if (id !== null) this.delete.emit(id);
  }
}