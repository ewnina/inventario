import { Component, inject, OnInit, signal } from '@angular/core';
import { DataTableComponent } from '../../../ui/data-table/data-table.component';
import { TableColumn } from '../../../ui/data-table/table.model';
import { PaginationComponent } from '../../../ui/pagination/pagination.component';
import { ButtonActionComponent } from '../../../ui/button-action/button-action.component';
import { ToastService } from '../../../ui/toast/toast.service';
import { EmployeesService } from '@services/employees.service';
import { DepartmentsService } from '@services/departments.service';
import { SitesService } from '@services/sites.service';
import { Employee } from '@models';
import { EmployeeFormComponent } from './employee-form.component';

@Component({
  selector: 'app-employees-list',
  standalone: true,
  imports: [DataTableComponent, ButtonActionComponent, PaginationComponent, EmployeeFormComponent],
  templateUrl: './employees-list.component.html'
})
export class EmployeesListComponent implements OnInit {
  private employeesService = inject(EmployeesService);
  private departmentsService = inject(DepartmentsService);
  private sitesService = inject(SitesService);

  showForm = signal(false);
  editingEmployeeId = signal<number | null>(null);
  showConfirmDialog = signal(false);
  employeeToDeactivate = signal<Employee | null>(null);

  currentPage = signal(1);
  pageSize = signal(10);
  searchQuery = signal('');
  filterDepartmentId = signal<number | null>(null);
  filterSiteId = signal<number | null>(null);

  departments = signal<{ id: number; departmentName: string }[]>([]);
  sites = signal<{ id: number; siteName: string }[]>([]);

  columns: TableColumn<Employee>[] = [
    { key: 'personNumber', label: '#', sortable: true },
    { key: 'userName', label: 'Usuario', sortable: true, filterable: true },
    { key: 'fullName', label: 'Nombre Completo', sortable: true, filterable: true },
    { key: 'jobTitle', label: 'Cargo', sortable: true, filterable: true },
    { key: 'departmentName', label: 'Departamento', sortable: true, filterable: true },
    { key: 'siteName', label: 'Sitio', sortable: true, filterable: true },
    { key: 'isActive', label: 'Activo', sortable: true },
  ];

  displayData = signal<any[]>([]);

  ngOnInit() {
    this.loadFilters();
    this.loadEmployees();
  }

  private async loadFilters() {
    try {
     
      const departmentsData = (await this.departmentsService.getAllFlat()).map(item => ({
        id: item.id,
        departmentName: item.departmentName
      }));
      const sitesData = (await this.sitesService.loadAllFlat()).map(site => ({
        id: site.id,
        siteName: site.siteName
      }));

      this.departments.set(departmentsData);
      this.sites.set(sitesData);
    } catch {
      ToastService.error('Error', 'No se pudieron cargar los filtros');
    }
  }

  async loadEmployees() {
    try {
      await this.employeesService.loadPaginated({
        page: this.currentPage(),
        limit: this.pageSize(),
        search: this.searchQuery() || undefined,
        departmentId: this.filterDepartmentId() || undefined,
        siteId: this.filterSiteId() || undefined
      });

      const employees = this.employeesService.employees().map(e => ({
        ...e,
        isActive: e.isActive,
        createdAt: new Date(e.createdAt).toLocaleDateString('es-ES')
      }));

      this.displayData.set(employees);
    } catch {
      ToastService.error('Error', 'No se pudieron cargar los empleados');
    }
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.loadEmployees();
  }

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  onDepartmentFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.filterDepartmentId.set(value ? Number(value) : null);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  onSiteFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.filterSiteId.set(value ? Number(value) : null);
    this.currentPage.set(1);
    this.loadEmployees();
  }

  openCreateModal(): void {
    this.editingEmployeeId.set(null);
    this.showForm.set(true);
  }

  openEditModal(personNumber: number): void {
    this.editingEmployeeId.set(personNumber);
    this.showForm.set(true);
  }

  onEditFromTable(row: any): void {
    if (row.personNumber) {
      this.openEditModal(row.personNumber);
    }
  }

  onDeactivateFromTable(row: any): void {
    if (row.personNumber) {
      const employee = this.employeesService.employees().find(e => e.personNumber === row.personNumber);
      if (employee) {
        this.employeeToDeactivate.set(employee);
        this.showConfirmDialog.set(true);
      }
    }
  }

  confirmDeactivate(): void {
    const employee = this.employeeToDeactivate();
    if (employee) {
      this.executeDeactivate(employee.personNumber);
    }
    this.showConfirmDialog.set(false);
    this.employeeToDeactivate.set(null);
  }

  cancelDeactivate(): void {
    this.showConfirmDialog.set(false);
    this.employeeToDeactivate.set(null);
  }

  async executeDeactivate(personNumber: number): Promise<void> {
    try {
      await this.employeesService.deactivate(personNumber);
      ToastService.warning('Empleado Desactivado', 'El empleado ha sido desactivado.');
      this.loadEmployees();
    } catch {
      ToastService.error('Error', 'No se pudo desactivar el empleado.');
    }
  }

  onFormClosed(success: boolean): void {
    this.showForm.set(false);
    if (success) {
      this.loadEmployees();
    }
  }

  get meta() {
    return this.employeesService.meta();
  }
}
