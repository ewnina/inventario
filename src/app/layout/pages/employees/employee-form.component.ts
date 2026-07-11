import { Component, EventEmitter, Output, effect, inject, input, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeesService } from '@services/employees.service';
import { DepartmentsService } from '@services/departments.service';
import { SitesService } from '@services/sites.service';
import { UsersService } from '@services/users.service';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { AutocompleteComponent } from '../../../ui/autocomplete/autocomplete.component';
import { Employee } from '@models';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule, CardComponent, CardFooterDirective, ButtonActionComponent, AutocompleteComponent],
  templateUrl: './employee-form.component.html'
})
export class EmployeeFormComponent {
  readonly employeeId = input<number | null>(null);

  @Output() closed = new EventEmitter<boolean>();

  private fb = inject(NonNullableFormBuilder);
  private employeesService = inject(EmployeesService);
  private departmentsService = inject(DepartmentsService);
  private sitesService = inject(SitesService);
  private usersService = inject(UsersService);

  isEdit = computed(() => this.employeeId() !== null);
  isSaving = signal(false);
  isLoadingEmployee = signal(false);

  departments = signal<{ id: number; departmentName: string }[]>([]);
  sites = signal<{ id: number; siteName: string }[]>([]);

  form = this.fb.group({
    personNumber: [0, [Validators.required, Validators.min(1)]],
    userName: ['', [Validators.required, Validators.maxLength(40)]],
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    workEmail: ['', Validators.maxLength(50)],
    jobTitle: ['', Validators.maxLength(100)],
    departmentId: [0, [Validators.required, Validators.min(1)]],
    userId: [0],
    siteId: [0],
    isActive: [true]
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
      this.form.patchValue({ userId: user.id });
    }
  }

  constructor() {
    this.loadFilterData();

    effect(() => {
      const id = this.employeeId();
      if (id !== null) {
        this.loadEmployee(id);
      } else {
        this.form.reset({
          personNumber: 0,
          userName: '',
          fullName: '',
          workEmail: '',
          jobTitle: '',
          departmentId: 0,
          siteId: 0,
          isActive: true
        });
      }
    });
  }

  private async loadFilterData() {
    try {
      await this.departmentsService.loadAll();
      this.departments.set(this.departmentsService.departments());

      const sitesData = await this.sitesService.loadAllFlat();
      this.sites.set(sitesData);
    } catch {
      // Filters failed to load, form will still work without them
    }
  }

  private async loadEmployee(id: number): Promise<void> {
    this.isLoadingEmployee.set(true);
    try {
      const employee = await new Promise<Employee>((resolve, reject) => {
        this.employeesService.getById(id).subscribe({ next: resolve, error: reject });
      });
      this.form.patchValue({
        personNumber: employee.personNumber,
        userName: employee.userName,
        fullName: employee.fullName,
        workEmail: employee.workEmail ?? '',
        jobTitle: employee.jobTitle ?? '',
        departmentId: employee.departmentId,
        userId: employee.userId ?? 0,
        siteId: employee.siteId ?? 0,
        isActive: employee.isActive
      });
    } finally {
      this.isLoadingEmployee.set(false);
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
      const dto = {
        personNumber: value.personNumber,
        userName: value.userName,
        fullName: value.fullName,
        workEmail: value.workEmail || undefined,
        jobTitle: value.jobTitle || undefined,
        departmentId: value.departmentId,
        userId: value.userId || undefined,
        siteId: value.siteId || undefined,
        isActive: value.isActive
      };

      const id = this.employeeId();
      if (id !== null) {
        await this.employeesService.update(id, dto);
      } else {
        await this.employeesService.create(dto);
      }
      this.closed.emit(true);
    } catch {
      // Error is handled by the service
    } finally {
      this.isSaving.set(false);
    }
  }
}
