import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SitesService } from '@services/index';
import { ButtonActionComponent, CardComponent, CardFooterDirective } from '@ui/index';

@Component({
  selector: 'app-sites-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent],
    templateUrl: './sites-form.component.html'
  })
export class SitesFormComponent {
  readonly siteId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();
  @Output() deactivate = new EventEmitter<number>();
  @Output() delete = new EventEmitter<number>();

  private fb = inject(NonNullableFormBuilder);
  private sitesService = inject(SitesService);

  isEdit = computed(() => this.siteId() !== null);
  isSaving = signal(false);
  isLoadingSite = signal(false);

  form = this.fb.group({
    siteName: ['', [Validators.required, Validators.minLength(2)]],
    isActive: [true]
  });

  constructor() {
    effect(() => {
      const id = this.siteId();
      if (id !== null) {
        this.loadSite(id);
      } else {
        this.form.reset({ siteName: '', isActive: true });
      }
    });
  }

  private async loadSite(id: number): Promise<void> {
    this.isLoadingSite.set(true);
    try {
      const site = await new Promise<any>((resolve, reject) => {
        this.sitesService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({ siteName: site.siteName, isActive: site.isActive });
    } finally {
      this.isLoadingSite.set(false);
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
      const id = this.siteId();
      if (id !== null) {
        await this.sitesService.update(id, value);
      } else {
        await this.sitesService.create(value);
      }
      this.closed.emit(true);
    } finally {
      this.isSaving.set(false);
    }
  }

  handleDeactivate(): void {
    const id = this.siteId();
    if (id !== null) this.deactivate.emit(id);
  }

  handleDelete(): void {
    const id = this.siteId();
    if (id !== null) this.delete.emit(id);
  }
}