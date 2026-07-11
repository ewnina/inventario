import { Component, Output, EventEmitter, inject, OnInit, signal, input, computed } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ToastService } from '../../../ui/toast/toast.service';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { ProfilesService } from '@services/profiles.service';
import { UsersService } from '@services/users.service';
import { CreateProfileDto, UpdateProfileDto } from '@models';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';
import { AutocompleteComponent } from '../../../ui/autocomplete/autocomplete.component';

@Component({
  selector: 'app-profiles-form',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonActionComponent, CardComponent, CardFooterDirective, AutocompleteComponent],
  templateUrl: './profiles-form.component.html'
})
export class ProfilesFormComponent implements OnInit {
  readonly userId = input<number | null>(null);
  @Output() closed = new EventEmitter<boolean>();

  private fb = inject(NonNullableFormBuilder);
  private profilesService = inject(ProfilesService);
  private usersService = inject(UsersService);

  isEdit = computed(() => this.userId() !== null);
  isSaving = signal(false);
  isLoadingProfile = signal(false);

  form = this.fb.group({
    userSearch: [{ value: '', disabled: false }],
    userId: [0, Validators.required],
    phone: ['', Validators.maxLength(20)],
    avatar: ['', Validators.maxLength(255)],
    language: ['es', [Validators.required, Validators.maxLength(10)]]
  });

  userSearchFn = async (query: string): Promise<any[]> => {
    await this.usersService.loadAll();
    const users = this.usersService.users();
    const q = query.toLowerCase();
    return users.filter(u =>
      (u.displayName?.toLowerCase().includes(q) ?? false) ||
      (u.userName?.toLowerCase().includes(q) ?? false)
    );
  };

  userDisplayFn = (item: any): string => item ? `${item.displayName} (@${item.userName})` : '';

  onUserSelected(user: any): void {
    if (user) {
      this.form.patchValue({ userId: user.id, userSearch: this.userDisplayFn(user) });
    }
  }

  async ngOnInit() {
    if (this.isEdit()) {
      this.isLoadingProfile.set(true);
      try {
        const profile = await this.profilesService.loadById(this.userId()!);
        this.form.patchValue({
          userId: profile.userId,
          phone: profile.phone || '',
          avatar: profile.avatar || '',
          language: profile.language
        });
        // Load user display name for the search field
        if (profile.user) {
          this.form.patchValue({ userSearch: this.userDisplayFn(profile.user) });
        } else {
          try {
            const user = await this.usersService.loadById(this.userId()!);
            this.form.patchValue({ userSearch: this.userDisplayFn(user) });
          } catch { /* ignore */ }
        }
        this.form.get('userId')?.disable();
        this.form.get('userSearch')?.disable();
      } catch {
        ToastService.error('Error', 'No se pudo cargar el perfil');
        this.closed.emit(false);
      } finally {
        this.isLoadingProfile.set(false);
      }
    }
  }

  private mapToDto(formValue: any): CreateProfileDto | UpdateProfileDto {
    return {
      userId: formValue.userId || 0,
      phone: formValue.phone.trim() || undefined,
      avatar: formValue.avatar.trim() || undefined,
      language: formValue.language.trim()
    };
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const raw = this.form.getRawValue();
    const dto = this.mapToDto(raw);

    try {
      if (this.userId()) {
        await this.profilesService.update(this.userId()!, dto as UpdateProfileDto);
        ToastService.success('Actualizado', 'El perfil ha sido actualizado.');
      } else {
        await this.profilesService.create(dto as CreateProfileDto);
        ToastService.success('Creado', 'El nuevo perfil ha sido registrado.');
      }
      this.closed.emit(true);
    } catch {
      ToastService.error('Error', 'Ocurrió un error al guardar los datos.');
    } finally {
      this.isSaving.set(false);
    }
  }
}
